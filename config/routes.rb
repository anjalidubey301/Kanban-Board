Rails.application.routes.draw do

  root "boards#index"

  resources :cards do
    collection do
      post :reorder
      get :timeline
      get :activity_logs
    end
  end
end