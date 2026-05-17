module EventLogger

  extend ActiveSupport::Concern

  def log_event(event_type, card, payload)

    BoardEvent.create!(
      event_type: event_type,
      card_id: card&.id,
      payload: payload
    )
  end
end