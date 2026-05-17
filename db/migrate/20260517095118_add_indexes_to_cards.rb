class AddIndexesToCards < ActiveRecord::Migration[7.1]
  def change
    add_index :cards, :column_name
    add_index :cards, :position
  end
end
