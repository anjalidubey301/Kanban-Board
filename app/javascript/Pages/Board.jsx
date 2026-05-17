import React, { useState } from "react"
import axios from "axios"

import {
  DragDropContext,
  Droppable,
  Draggable
} from "@hello-pangea/dnd"

export default function Board({ cards, events }) {

  const [allCards, setAllCards] = useState(cards)

  const [activityLogs, setActivityLogs] =
    useState(events)

  const [title, setTitle] = useState("")

  const [description, setDescription] =
    useState("")

  const [historicalMode, setHistoricalMode] =
    useState(false)

  const columns = [
    "Backlog",
    "To Do",
    "In Progress",
    "In Review",
    "Done"
  ]

  const createCard = async () => {

    if (!title.trim()) return

    const response = await axios.post(
      "/cards",
      {
        title,
        description
      }
    )

    setAllCards([
      ...allCards,
      response.data
    ])

    fetchLogs()

    setTitle("")
    setDescription("")
  }

  const fetchLogs = async () => {

    const response =
      await axios.get(
        "/cards/activity_logs"
      )

    setActivityLogs(response.data)
  }

  const deleteCard = async (id) => {

    if (historicalMode) return

    await axios.delete(`/cards/${id}`)

    setAllCards(
      allCards.filter(
        card => card.id !== id
      )
    )

    fetchLogs()
  }

  const editCard = async (card) => {

    if (historicalMode) return

    const newTitle =
      prompt("Edit title", card.title)

    if (!newTitle) return

    const response = await axios.put(
      `/cards/${card.id}`,
      {
        title: newTitle,
        description: card.description
      }
    )

    const updatedCards = allCards.map(c =>
      c.id === card.id
        ? response.data
        : c
    )

    setAllCards(updatedCards)

    fetchLogs()
  }

  const calculatePosition = (
    index,
    column
  ) => {

    const columnCards = allCards
      .filter(card =>
        card.column_name === column
      )
      .sort(
        (a, b) =>
          a.position - b.position
      )

    if (columnCards.length === 0)
      return 1

    if (index === 0)
      return columnCards[0].position / 2

    if (index >= columnCards.length)
      return (
        columnCards[
          columnCards.length - 1
        ].position + 1
      )

    const prev =
      columnCards[index - 1].position

    const next =
      columnCards[index].position

    return (prev + next) / 2
  }

  const handleDragEnd = async (
    result
  ) => {

    if (!result.destination) return

    if (historicalMode) return

    const {
      destination,
      draggableId
    } = result

    const updatedCards = [...allCards]

    const movedCard = updatedCards.find(
      card =>
        card.id === Number(draggableId)
    )

    movedCard.column_name =
      destination.droppableId

    movedCard.position =
      calculatePosition(
        destination.index,
        destination.droppableId
      )

    const sortedCards =
      [...updatedCards].sort(
        (a, b) => {

          if (
            a.column_name ===
            b.column_name
          ) {

            return (
              a.position -
              b.position
            )
          }

          return a.column_name.localeCompare(
            b.column_name
          )
        }
      )

    setAllCards(sortedCards)

    await axios.post(
      "/cards/reorder",
      {
        id: draggableId,
        column_name:
          destination.droppableId,
        position: movedCard.position
      }
    )

    fetchLogs()
  }

  const loadHistoricalState =
    async (timestamp) => {

      const response =
        await axios.get(
          `/cards/timeline?timestamp=${timestamp}`
        )

      setAllCards(response.data)

      setHistoricalMode(true)
    }

  const returnToLive = () => {

    window.location.reload()
  }

  const formatLog = (log) => {

    const payload = log.payload

    switch (log.event_type) {

      case "created":
        return `Card '${payload.title}' created`

      case "updated":
        return `Card updated to '${payload.new_title}'`

      case "moved":
        return `Card moved from ${payload.from} to ${payload.to}`

      case "reordered":
        return `Card reordered in ${payload.to}`

      case "deleted":
        return `Card '${payload.title}' deleted`

      default:
        return log.event_type
    }
  }

  return (
    <div className="p-5 bg-gray-50 min-h-screen">

      <div className="flex justify-between mb-5">

        <h1 className="text-3xl font-bold">
          Kanban Board
        </h1>

        {
          historicalMode && (
            <button
              onClick={returnToLive}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Back To Live Board
            </button>
          )
        }

      </div>

      {
        historicalMode && (
          <div className="bg-yellow-200 p-3 rounded mb-4">
            Viewing Historical Read Only State
          </div>
        )
      }

      <div className="flex gap-3 mb-6">

        <input
          type="text"
          placeholder="Card title"
          value={title}
          disabled={historicalMode}
          onChange={(e) =>
            setTitle(e.target.value)
          }
          className="border p-2 rounded"
        />

        <input
          type="text"
          placeholder="Description"
          value={description}
          disabled={historicalMode}
          onChange={(e) =>
            setDescription(e.target.value)
          }
          className="border p-2 rounded"
        />

        <button
          onClick={createCard}
          disabled={historicalMode}
          className="bg-green-500 text-white px-4 rounded"
        >
          Create Card
        </button>

      </div>

      <div className="mb-6">

        <h2 className="font-bold mb-2">
          Timeline
        </h2>

        <input
          type="range"
          min="0"
          max={activityLogs.length - 1}
          className="w-full"
          onChange={(e) => {

            const log =
              activityLogs[
                e.target.value
              ]

            if (log) {

              loadHistoricalState(
                log.created_at
              )
            }
          }}
        />

      </div>

      <div className="flex gap-5">

        <DragDropContext
          onDragEnd={handleDragEnd}
        >

          <div className="grid grid-cols-5 gap-4 flex-1">

            {
              columns.map(column => {

                const columnCards =
                  allCards
                    .filter(card =>
                      card.column_name === column
                    )
                    .sort(
                      (a, b) =>
                        a.position -
                        b.position
                    )

                return (

                  <Droppable
                    droppableId={column}
                    key={column}
                  >

                    {(provided) => (

                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="bg-gray-100 rounded p-4 min-h-[500px]"
                      >

                        <h2 className="font-bold mb-4">
                          {column}
                        </h2>

                        {
                          columnCards.map(
                            (
                              card,
                              index
                            ) => (

                              <Draggable
                                draggableId={String(card.id)}
                                index={index}
                                key={card.id}
                                isDragDisabled={
                                  historicalMode
                                }
                              >

                                {(provided) => (

                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className="bg-white p-3 mb-3 rounded shadow"
                                  >

                                    <h3 className="font-semibold">
                                      {card.title}
                                    </h3>

                                    <p className="text-sm text-gray-600 mb-3">
                                      {card.description}
                                    </p>

                                    <div className="flex gap-2">

                                      <button
                                        disabled={historicalMode}
                                        onClick={() =>
                                          editCard(card)
                                        }
                                        className="bg-yellow-400 px-2 py-1 rounded text-sm"
                                      >
                                        Edit
                                      </button>

                                      <button
                                        disabled={historicalMode}
                                        onClick={() =>
                                          deleteCard(card.id)
                                        }
                                        className="bg-red-500 text-white px-2 py-1 rounded text-sm"
                                      >
                                        Delete
                                      </button>

                                    </div>

                                  </div>
                                )}

                              </Draggable>
                            )
                          )
                        }

                        {provided.placeholder}

                      </div>
                    )}

                  </Droppable>
                )
              })
            }

          </div>

        </DragDropContext>

        <div className="w-80 bg-white rounded shadow p-4 h-fit">

          <h2 className="font-bold text-lg mb-4">
            Activity Log
          </h2>

          <div className="space-y-3">

            {
              activityLogs.map(log => (

                <div
                  key={log.id}
                  className="border-b pb-2 text-sm"
                >

                  {formatLog(log)}

                </div>
              ))
            }

          </div>

        </div>

      </div>

    </div>
  )
}