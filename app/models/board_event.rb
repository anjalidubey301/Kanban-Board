class BoardEvent < ApplicationRecord
  belongs_to :card
  validates :event_type, presence: true
end
