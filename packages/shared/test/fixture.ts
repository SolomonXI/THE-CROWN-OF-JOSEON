export const fixture = () => ({
  schemaVersion: 1,
  id: "technical",
  title: "A fictional court encounter",
  startNodeId: "arrival",
  speakers: { attendant: "Attendant", king: "The King" },
  stats: { favour: { min: 0, max: 10, initial: 5 } },
  flags: ["ledger"],
  help: { "who am i": "You are a fictional newcomer." },
  nodes: [
    {
      id: "arrival",
      speaker: "attendant",
      text: "Will you bring the ledger?",
      choices: [
        {
          id: "take",
          text: "Take the ledger",
          aliases: ["bring it", "take the ledger"],
          targetNodeId: "audience",
          effects: [
            { flag: "ledger", set: true },
            { stat: "favour", add: 20 },
          ],
        },
        {
          id: "leave",
          text: "Leave it",
          aliases: ["leave it"],
          targetNodeId: "audience",
        },
      ],
    },
    {
      id: "audience",
      speaker: "king",
      text: "What can you show me?",
      choices: [
        {
          id: "show",
          text: "Show the ledger",
          aliases: ["show it"],
          condition: { flag: "ledger", is: true },
          targetNodeId: "protected",
        },
        {
          id: "withdraw",
          text: "Ask to leave",
          aliases: ["let me leave"],
          targetNodeId: "parting",
        },
      ],
    },
    {
      id: "protected",
      speaker: "king",
      text: "The witness will be heard.",
      ending: "protector",
    },
    {
      id: "parting",
      speaker: "attendant",
      text: "You leave the audience.",
      ending: "parting",
    },
  ],
});
