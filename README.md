# Kanban Board with Time Travel

A single-board Kanban application built using Ruby on Rails, React, Inertia.js, PostgreSQL, and Tailwind CSS.

The application supports:

- Creating cards
- Editing cards
- Deleting cards
- Drag and drop movement
- Reordering within columns
- Historical timeline replay
- Activity logs
- Read-only historical board states

---

# Tech Stack

## Backend
- Ruby on Rails
- PostgreSQL

## Frontend
- React
- Inertia.js
- Tailwind CSS

## Libraries
- @hello-pangea/dnd
- axios
- acts_as_list

---

# Versions

```bash
Ruby 3.3+
Rails 8+
Node 20+
PostgreSQL 14+
```

---

# Setup Instructions

## 1. Clone Repository

```bash
git clone <repository_url>
cd kanban_board
```

---

## 2. Install Ruby Gems

```bash
bundle install
```

---

## 3. Install Frontend Packages

```bash
npm install
```

---

## 4. Create Database

```bash
rails db:create
```

---

## 5. Run Database Migrations

```bash
rails db:migrate
```

---

## 6. Start Application

```bash
yarn build --watch
rails s
```

---

# Open Application

```text
http://localhost:3000
```

---

# Application Features

## Kanban Columns

The board contains the following columns:

1. Backlog
2. To Do
3. In Progress
4. In Review
5. Done

---

# Card Features

Users can:

- Create cards
- Edit cards
- Delete cards
- Drag cards between columns
- Reorder cards within a column

---

# Time Travel Feature

Every board action is stored as an event inside the `board_events` table.

Supported events:

- Card created
- Card updated
- Card moved
- Card reordered
- Card deleted

The timeline slider allows users to:

- Move to any previous point in time
- View the board exactly as it existed
- Return to the live board

Historical mode is fully read-only.

---

# Architecture Overview

## Current Board State

The `cards` table stores the latest live state of the board.

Example fields:

- title
- description
- column_name
- position

---

# Historical Events

The `board_events` table stores every action performed on the board.

Each event includes:

- event_type
- card_id
- payload
- timestamp

Example event payload:

```json
{
  "from": "To Do",
  "to": "Done"
}
```

---

# Timeline Reconstruction

Historical board reconstruction is implemented using event replay.

Steps:

1. Fetch all events before the selected timestamp
2. Replay events sequentially
3. Rebuild board state in memory
4. Return reconstructed cards

This guarantees accurate historical playback.

---

# Why Event Sourcing?

I chose custom event sourcing instead of relying fully on versioning gems because:

- Better control over historical reconstruction
- Easier activity log generation
- More scalable architecture
- Clear separation between current state and historical events
- Easier optimization for large datasets

---

# Card Ordering Strategy

The application uses fractional positioning.

Example:

```text
1
1.5
2
```

Benefits:

- Reordering does not require updating all cards
- Better performance for drag-and-drop
- Scales efficiently for large columns

---

# Activity Log

The activity log is generated directly from historical events.

Example:

- Card "Fix Login Bug" created
- Card moved from To Do to Done
- Card reordered in In Progress
- Card deleted

---

# Scaling Discussion

## Current Design

The application performs well for thousands of events because:

- Historical events are indexed
- Current board state is separated from event history
- Reordering avoids mass updates

---

# Scaling To 100,000+ Events

For production-scale systems, I would add:

## Snapshotting

Store full board snapshots every N events.

This reduces reconstruction time.

Example:

- Snapshot every 1000 events
- Replay only recent events after snapshot

---

## Redis Caching

Cache reconstructed historical states.

---

## Pagination

Paginate activity logs.

---

## Background Processing

Move expensive historical reconstruction into background jobs if needed.

---

## Database Optimizations

Add additional indexes:

- created_at
- event_type
- card_id

Partition large historical tables if required.

---

# Future Improvements

- Real-time updates using ActionCable
- Multiple boards support
- User authentication
- Optimistic UI updates
- Undo/redo support
- Snapshot compression

---

# Commit History

The project was developed incrementally with meaningful commits to show architecture evolution and implementation steps.

---

# Screen Recording

A short screen recording demonstrating:

- card creation
- editing
- drag/drop
- deletion
- activity logs
- historical timeline
- read-only mode

is included with the submission.