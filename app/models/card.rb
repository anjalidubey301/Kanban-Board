class Card < ApplicationRecord
  validates :title, presence: true

  validates :column_name, inclusion: {
    in: [
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done"
    ]
  }
end
