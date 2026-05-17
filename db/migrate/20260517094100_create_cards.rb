class CreateCards < ActiveRecord::Migration[7.1]
  def change
    create_table :cards do |t|
      t.string :title
      t.text :description
      t.string :column_name
      t.decimal :position
      t.datetime :deleted_at

      t.timestamps
    end
  end
end
