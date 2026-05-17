class CardsController < ApplicationController

  include EventLogger

  def create

    card = Card.create!(
      title: params[:title],
      description: params[:description],
      column_name: "Backlog",
      position: next_position("Backlog")
    )

    log_event(
      "created",
      card,
      {
				title: card.title,
				description: card.description,
				column_name: card.column_name,
				position: card.position
			}
    )

    render json: card
  end

  def update

    card = Card.find(params[:id])

    old_title = card.title
    old_description = card.description

    card.update!(
      title: params[:title],
      description: params[:description]
    )

    log_event(
      "updated",
      card,
      {
        old_title: old_title,
        new_title: card.title,
        old_description: old_description,
        new_description: card.description
      }
    )

    render json: card
  end

  def destroy

    card = Card.find(params[:id])

    card.update!(
      deleted_at: Time.current
    )

    log_event(
      "deleted",
      card,
      {
        title: card.title
      }
    )

    render json: {
      success: true
    }
  end

  def reorder

    card = Card.find(params[:id])

    old_column = card.column_name

    card.update!(
      column_name: params[:column_name],
      position: params[:position]
    )

    event_type =
      old_column != params[:column_name] ?
      "moved" :
      "reordered"

    log_event(
      event_type,
      card,
      {
        from: old_column,
        to: params[:column_name],
        position: params[:position]
      }
    )

    render json: card
  end

  def activity_logs

    logs = BoardEvent
      .order(created_at: :desc)
      .limit(20)

    render json: logs
  end

  def timeline

    timestamp = Time.parse(params[:timestamp])

    cards = reconstruct_board(timestamp)

    render json: cards
  end

  private

  def reconstruct_board(timestamp)

    active_cards = {}

    events = BoardEvent
      .where("created_at <= ?", timestamp)
      .order(:created_at)

    events.each do |event|

      payload = event.payload

      case event.event_type

      when "created"

        active_cards[event.card_id] = {
          id: event.card_id,
          title: payload["title"],
          description: payload["description"],
          column_name: payload["column_name"],
          position: payload["position"]
        }

      when "updated"

        if active_cards[event.card_id]

          active_cards[event.card_id][:title] =
            payload["new_title"]

          active_cards[event.card_id][:description] =
            payload["new_description"]
        end

      when "moved", "reordered"

        if active_cards[event.card_id]

          active_cards[event.card_id][:column_name] =
            payload["to"]

          active_cards[event.card_id][:position] =
            payload["position"]
        end

      when "deleted"

        active_cards.delete(event.card_id)
      end
    end

    active_cards.values
  end

  def next_position(column)

    last_card = Card.where(
      column_name: column
    ).order(position: :asc).last

    return 1 unless last_card

    last_card.position + 1
  end
end
