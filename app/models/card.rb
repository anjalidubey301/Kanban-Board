class Card < ApplicationRecord
  acts_as_list scope: :column_name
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
