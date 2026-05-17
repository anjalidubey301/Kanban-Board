class CreateBoardEvents < ActiveRecord::Migration[7.1]
  def change
    create_table :board_events do |t|
      t.string :event_type
      t.integer :card_id
      t.jsonb :payload

      t.timestamps
    end
  end
end
