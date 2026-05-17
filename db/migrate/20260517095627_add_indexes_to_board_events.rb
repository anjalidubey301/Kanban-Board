class AddIndexesToBoardEvents < ActiveRecord::Migration[7.1]
  def change
    add_index :board_events, :created_at
    add_index :board_events, :card_id
  end
end
