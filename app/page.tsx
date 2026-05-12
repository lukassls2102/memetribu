"use client";

import { useState } from "react";

type RequestType = {
  id: number;
  name: string;
  status: "pending" | "accepted" | "refused";
};

type MessageType = {
  id: number;
  sender: string;
  text: string;
};

type EventType = {
  id: number;
  title: string;
  city: string;
  creator: string;
  description: string;
  requests: RequestType[];
  messages: MessageType[];
};

export default function Home() {
  const [events, setEvents] = useState<EventType[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [openChatId, setOpenChatId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [city, setCity] = useState("");
  const [creator, setCreator] = useState("");
  const [description, setDescription] = useState("");
  const [chatText, setChatText] = useState("");

  function createEvent() {
    if (!title || !city || !creator) return;

    setEvents([
      {
        id: Date.now(),
        title,
        city,
        creator,
        description,
        requests: [],
        messages: [],
      },
      ...events,
    ]);

    setTitle("");
    setCity("");
    setCreator("");
    setDescription("");
    setShowModal(false);
  }

  function sendRequest(eventId: number) {
    setEvents(
      events.map((event) =>
        event.id === eventId
          ? {
              ...event,
              requests: [
                ...event.requests,
                {
                  id: Date.now(),
                  name: "Visiteur test",
                  status: "pending",
                },
              ],
            }
          : event
      )
    );
  }

  function updateRequest(
    eventId: number,
    requestId: number,
    status: "accepted" | "refused"
  ) {
    setEvents(
      events.map((event) =>
        event.id === eventId
          ? {
              ...event,
              requests: event.requests.map((request) =>
                request.id === requestId ? { ...request, status } : request
              ),
            }
          : event
      )
    );
  }

  function sendMessage(eventId: number) {
    if (!chatText.trim()) return;

    setEvents(
      events.map((event) =>
        event.id === eventId
          ? {
              ...event,
              messages: [
                ...event.messages,
                {
                  id: Date.now(),
                  sender: "Moi",
                  text: chatText,
                },
              ],
            }
          : event
      )
    );

    setChatText("");
  }

  const pendingRequests = events.flatMap((event) =>
    event.requests
      .filter((request) => request.status === "pending")
      .map((request) => ({
        ...request,
        eventId: event.id,
        eventTitle: event.title,
      }))
  );

  const openChatEvent = events.find((event) => event.id === openChatId);

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10 p-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">MêmeTribu</h1>

        <button
          onClick={() => setShowModal(true)}
          className="bg-white text-black px-5 py-3 rounded-full font-bold hover:bg-gray-200"
        >
          Créer une activité
        </button>
      </header>

      <section className="p-8">
        <h2 className="text-4xl font-bold mb-8">Activités publiées</h2>

        {events.length === 0 && (
          <div className="border border-white/10 rounded-3xl p-10 text-center text-gray-400">
            Aucune activité pour le moment.
          </div>
        )}

        <div className="grid gap-6">
          {events.map((event) => {
            const acceptedMembers = event.requests.filter(
              (request) => request.status === "accepted"
            );

            return (
              <div
                key={event.id}
                className="border border-white/10 bg-white/5 rounded-3xl p-6"
              >
                <h3 className="text-3xl font-bold">{event.title}</h3>

                <p className="mt-3 text-gray-300">{event.description}</p>

                <div className="mt-5 flex gap-6 text-sm text-gray-400">
                  <p>📍 {event.city}</p>
                  <p>👤 {event.creator}</p>
                  <p>✅ {acceptedMembers.length} accepté(s)</p>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => sendRequest(event.id)}
                    className="bg-white text-black px-5 py-3 rounded-full font-bold hover:bg-gray-200"
                  >
                    Demander
                  </button>

                  <button
                    onClick={() => setOpenChatId(event.id)}
                    className="border border-white/10 px-5 py-3 rounded-full font-bold hover:bg-white/10"
                  >
                    Salon
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="p-8 border-t border-white/10">
        <h2 className="text-4xl font-bold mb-8">
          Demandes reçues ({pendingRequests.length})
        </h2>

        {pendingRequests.length === 0 && (
          <div className="border border-white/10 rounded-3xl p-10 text-center text-gray-400">
            Aucune demande pour le moment.
          </div>
        )}

        <div className="grid gap-4">
          {pendingRequests.map((request) => (
            <div
              key={request.id}
              className="border border-white/10 bg-white/5 rounded-3xl p-6"
            >
              <p className="text-gray-400">Activité : {request.eventTitle}</p>
              <h3 className="text-2xl font-bold mt-2">{request.name}</h3>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() =>
                    updateRequest(request.eventId, request.id, "accepted")
                  }
                  className="bg-green-400 text-black px-5 py-3 rounded-full font-bold"
                >
                  Accepter
                </button>

                <button
                  onClick={() =>
                    updateRequest(request.eventId, request.id, "refused")
                  }
                  className="bg-red-400 text-black px-5 py-3 rounded-full font-bold"
                >
                  Refuser
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {openChatEvent && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8 w-full max-w-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold">
                  Salon — {openChatEvent.title}
                </h2>

                <p className="text-gray-400 mt-2">
                  Créateur : {openChatEvent.creator}
                </p>
              </div>

              <button
                onClick={() => setOpenChatId(null)}
                className="border border-white/10 px-4 py-2 rounded-full"
              >
                Fermer
              </button>
            </div>

            <div className="mt-6 border border-white/10 rounded-2xl p-4 min-h-[250px] max-h-[300px] overflow-y-auto">
              {openChatEvent.messages.length === 0 && (
                <p className="text-gray-500 text-center mt-20">
                  Aucun message pour le moment.
                </p>
              )}

              <div className="grid gap-3">
                {openChatEvent.messages.map((message) => (
                  <div
                    key={message.id}
                    className="bg-black rounded-2xl p-4"
                  >
                    <p className="font-bold">{message.sender}</p>
                    <p className="text-gray-300">{message.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <input
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Écrire un message..."
                className="bg-black border border-white/10 rounded-2xl h-12 px-4 flex-1"
              />

              <button
                onClick={() => sendMessage(openChatEvent.id)}
                className="bg-white text-black px-5 py-3 rounded-full font-bold"
              >
                Envoyer
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8 w-full max-w-xl">
            <h2 className="text-3xl font-bold">Créer une activité</h2>

            <div className="mt-6 grid gap-4">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nom de l’activité"
                className="bg-black border border-white/10 rounded-2xl h-12 px-4"
              />

              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ville"
                className="bg-black border border-white/10 rounded-2xl h-12 px-4"
              />

              <input
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                placeholder="Ton prénom"
                className="bg-black border border-white/10 rounded-2xl h-12 px-4"
              />

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="bg-black border border-white/10 rounded-2xl p-4 min-h-[120px]"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={createEvent}
                className="bg-white text-black px-5 py-3 rounded-full font-bold hover:bg-gray-200"
              >
                Publier
              </button>

              <button
                onClick={() => setShowModal(false)}
                className="border border-white/10 px-5 py-3 rounded-full"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}