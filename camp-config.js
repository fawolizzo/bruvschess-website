// Registration intake and manual Moniepoint transfers. BruvChess reviews and matches payments manually.
window.BRUVCHESS_CAMP = Object.freeze({
  "preview": false,
  "registrationStatus": "Registration requests open",
  "registrationEnabled": true,
  "paymentsEnabled": true,
  "notifyEnabled": false,
  "approvals": {
    "venue": false,
    "hotelNamingPermission": false,
    "paymentSetup": false,
    "refundProcess": true,
    "finalPolicy": true
  },
  "venuePreview": "Venue | Eko Hotels & Suites, Victoria Island, Lagos Room reservation pending.",
  "venuePublic": "Venue | Eko Hotels & Suites, Victoria Island, Lagos Room reservation pending.",
  "showPricing": true,
  "timeZone": "Africa/Lagos",
  "prices": [
    {
      "label": "Standard registration",
      "amount": 500000,
      "startsAt": null,
      "endsBefore": "2027-01-28T00:00:00+01:00",
      "description": "Through January 27, 2027"
    },
    {
      "label": "Late registration",
      "amount": 600000,
      "startsAt": "2027-01-28T00:00:00+01:00",
      "endsBefore": "2027-02-13T00:00:00+01:00",
      "description": "January 28–February 12, 2027 | If spaces remain"
    }
  ],
  "schedule": {
    "label": "Daily schedule | Lagos time",
    "rows": [
      [
        "8:45–9:00 AM",
        "Drop-off and check-in"
      ],
      [
        "9:00–10:15 AM",
        "Supervised training game"
      ],
      [
        "10:15 AM–12:00 PM",
        "Review and analyse the morning games"
      ],
      [
        "12:00–1:00 PM",
        "Lunch and rest"
      ],
      [
        "1:00–2:15 PM",
        "Afternoon coaching session"
      ],
      [
        "2:15–2:45 PM",
        "Break"
      ],
      [
        "2:45–4:00 PM",
        "Second coaching and analysis session"
      ],
      [
        "4:00–4:30 PM",
        "Break"
      ],
      [
        "4:30–5:30 PM",
        "Practical training and position exercises"
      ],
      [
        "5:30 PM",
        "Camp ends and parent or guardian pickup begins"
      ]
    ]
  },
  "draftPolicy": {
    "title": "Cancellation and refund policy",
    "notice": "All withdrawal deadlines use Lagos time. Cancellation charges are assessed individually.",
    "items": [
      {
        "title": "Withdrawals through January 27, 2027",
        "text": "Refund the amount paid less a reasonable cancellation charge capped at ₦50,000."
      },
      {
        "title": "Withdrawals January 28–February 12, 2027",
        "text": "Refund the amount paid less a reasonable cancellation charge capped at ₦100,000."
      },
      {
        "title": "How cancellation charges are assessed",
        "text": "These caps are maximums, not automatic deductions. Consider the notice given and whether the place can be filled."
      },
      {
        "title": "Withdrawals after February 12, 2027",
        "text": "Withdrawals will be reviewed individually."
      },
      {
        "title": "Death or hospitalisation",
        "text": "No cancellation fee will be charged if the camper cannot attend because of death or hospitalisation."
      },
      {
        "title": "If BruvChess cancels or cannot confirm the camp",
        "text": "Refund the full amount paid, with no deduction."
      },
      {
        "title": "If BruvChess reschedules",
        "text": "Families may choose between the new dates and a full refund."
      }
    ],
    "withdrawalContact": null
  },
  "hotelNamingPermission": false,
  "approvedWithdrawalContact": null,
  "paymentMethod": "manual-bank-transfer"
});
