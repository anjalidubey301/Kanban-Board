class BoardsController < ApplicationController
  def index
    cards = Card.where(deleted_at: nil).order(:column_name, :position)
    events = BoardEvent.order(created_at: :asc)

    render inertia: "Board", props: {
      cards: cards.as_json,
      events: events.as_json
    }
  end
end