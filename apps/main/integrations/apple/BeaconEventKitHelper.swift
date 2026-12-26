import EventKit
import Foundation
import CoreGraphics

struct CalendarEvent: Codable {
  let id: String
  let title: String
  let start: String
  let end: String
  let calendar: String
  let isAllDay: Bool
  let location: String?
  let notes: String?
  let url: String?
  let color: String?
}
struct CalendarItem: Codable {
  let id: String
  let title: String
  let color: String?
  let isSubscribed: Bool
}
struct Reminder: Codable {
  let id: String
  let title: String
  let dueDate: String?
  let list: String
}

func hexFromCGColor(_ cgColor: CGColor?) -> String? {
  guard let cgColor = cgColor, let components = cgColor.components, components.count >= 3 else { return nil }
  let r = components[0]
  let g = components[1]
  let b = components[2]
  return String(format: "#%02X%02X%02X", Int(r * 255.0), Int(g * 255.0), Int(b * 255.0))
}

func output<T: Encodable>(_ value: T) {
  let encoder = JSONEncoder()
  encoder.outputFormatting = [.sortedKeys]
  print(String(data: try! encoder.encode(value), encoding: .utf8)!)
}
func fail(_ message: String) -> Never {
  FileHandle.standardError.write(Data(message.utf8))
  exit(1)
}
func waitForAccess(_ request: (@escaping (Bool, Error?) -> Void) -> Void) -> Bool {
  let semaphore = DispatchSemaphore(value: 0)
  var granted = false
  request { ok, _ in granted = ok; semaphore.signal() }
  semaphore.wait()
  return granted
}

// EventKit has no replacement on macOS 13. The call is reached only on that
// release; macOS 14+ takes the full-access API below.
@available(macOS, introduced: 10.8, deprecated: 14.0)
func legacyAccess(_ store: EKEventStore, _ entity: EKEntityType) -> Bool {
  waitForAccess { completion in store.requestAccess(to: entity, completion: completion) }
}

func access(_ store: EKEventStore, _ entity: EKEntityType) -> Bool {
  if #available(macOS 14.0, *) {
    return entity == .event
      ? waitForAccess { completion in store.requestFullAccessToEvents(completion: completion) }
      : waitForAccess { completion in store.requestFullAccessToReminders(completion: completion) }
  }
  return legacyAccess(store, entity)
}

let args = CommandLine.arguments
let store = EKEventStore()
let iso = ISO8601DateFormatter()

func parseISO8601(_ string: String) -> Date? {
  if let d = iso.date(from: string) { return d }
  let withFrac = ISO8601DateFormatter()
  withFrac.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
  return withFrac.date(from: string)
}

guard args.count >= 2 else { fail("Expected calendar, calendars, create_event, delete_event, or reminders command") }

let command = args[1]

switch command {
case "calendar":
  guard args.count == 4, let start = parseISO8601(args[2]), let end = parseISO8601(args[3]) else {
    fail("Calendar requires ISO start and end")
  }
  guard access(store, .event) else { fail("Calendar access was not granted") }
  let predicate = store.predicateForEvents(withStart: start, end: end, calendars: nil)
  let events = store.events(matching: predicate).map { event in
    CalendarEvent(
      id: event.eventIdentifier,
      title: event.title ?? "Untitled event",
      start: iso.string(from: event.startDate),
      end: iso.string(from: event.endDate),
      calendar: event.calendar.title,
      isAllDay: event.isAllDay,
      location: event.location,
      notes: event.notes,
      url: event.url?.absoluteString,
      color: hexFromCGColor(event.calendar.cgColor)
    )
  }
  output(events)

case "calendars":
  guard access(store, .event) else { fail("Calendar access was not granted") }
  let cals = store.calendars(for: .event).map { cal in
    CalendarItem(
      id: cal.calendarIdentifier,
      title: cal.title,
      color: hexFromCGColor(cal.cgColor),
      isSubscribed: cal.isSubscribed
    )
  }
  output(cals)

case "create_event":
  guard args.count >= 7,
        let start = parseISO8601(args[4]),
        let end = parseISO8601(args[5]) else {
    fail("create_event requires calendar, title, startIso, endIso, isAllDay")
  }
  guard access(store, .event) else { fail("Calendar access was not granted") }
  let calIdOrName = args[2]
  let title = args[3]
  let isAllDay = args[6] == "true"
  let location = args.count > 7 && !args[7].isEmpty ? args[7] : nil
  let notes = args.count > 8 && !args[8].isEmpty ? args[8] : nil

  let event = EKEvent(eventStore: store)
  event.title = title
  event.startDate = start
  event.endDate = end
  event.isAllDay = isAllDay
  if let loc = location { event.location = loc }
  if let n = notes { event.notes = n }

  let cals = store.calendars(for: .event)
  if let matched = cals.first(where: { $0.calendarIdentifier == calIdOrName || $0.title.lowercased() == calIdOrName.lowercased() }) {
    event.calendar = matched
  } else if let defCal = store.defaultCalendarForNewEvents {
    event.calendar = defCal
  } else if let firstWritable = cals.first(where: { $0.allowsContentModifications }) {
    event.calendar = firstWritable
  } else {
    fail("No writable calendar found")
  }

  do {
    try store.save(event, span: .thisEvent, commit: true)
    output(["id": event.eventIdentifier, "title": event.title])
  } catch {
    fail("Failed to save event: \(error.localizedDescription)")
  }

case "delete_event":
  guard args.count >= 3 else { fail("delete_event requires eventId") }
  guard access(store, .event) else { fail("Calendar access was not granted") }
  let eventId = args[2]
  if let event = store.event(withIdentifier: eventId) {
    do {
      try store.remove(event, span: .thisEvent, commit: true)
      output(["success": true])
    } catch {
      fail("Failed to delete event: \(error.localizedDescription)")
    }
  } else {
    fail("Event not found")
  }

case "reminders":
  guard access(store, .reminder) else { fail("Reminders access was not granted") }
  let semaphore = DispatchSemaphore(value: 0)
  var found: [EKReminder] = []
  store.fetchReminders(matching: store.predicateForIncompleteReminders(withDueDateStarting: nil, ending: nil, calendars: nil)) { reminders in
    found = reminders ?? []
    semaphore.signal()
  }
  semaphore.wait()
  output(found.map { reminder in
    Reminder(
      id: reminder.calendarItemIdentifier,
      title: reminder.title ?? "Untitled reminder",
      dueDate: reminder.dueDateComponents.flatMap { Calendar.current.date(from: $0) }.map(iso.string),
      list: reminder.calendar.title
    )
  })

default:
  fail("Unknown command: \(command)")
}
