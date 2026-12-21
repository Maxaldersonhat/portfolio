---
title: Waiting for open banking in Kenya
date: 2026-12-20
summary: Following Kenya's open finance legislation and what it could mean for Moneypod.
draft: false
---

One of the things I'm looking forward to as I build Moneypod is the introduction of open banking in Kenya.

At the moment, Moneypod relies heavily on parsing SMS messages to build a picture of someone's finances. It works, especially in Kenya, where a good portion of our daily transactions happen through mobile money. But there are limitations to building a personal finance application around SMS messages.

Not every bank sends a detailed transaction notification. Some messages don't contain enough information, others change their formats, and if a message is missing, Moneypod has no way of knowing that a transaction happened in the first place. Ideally, I would want users to connect their financial accounts and, with their consent, allow Moneypod to retrieve their transaction history directly.

I've been following the developments around open banking in Kenya for a while now. I even have a scheduled task on ChatGPT that checks for developments every week and notifies me of anything relevant to Moneypod.

In September 2026, the Central Bank of Kenya and the National Treasury published the [draft National Payment System Bill, 2026](https://centralbank.go.ke/draft-national-payment-system-policy-and-national-payment-system-bill-2026/). Section 29 particularly caught my attention because it addresses open finance and the secure sharing of financial data with third parties, subject to customer consent.

Of course, a bill is one thing, and having working APIs that developers can actually integrate with is another. There are still questions around authorisation, licensing, API standards, security requirements and how much it will cost smaller developers to access these services.

What I'm particularly interested in is the proposed [regulatory sandbox](https://centralbank.go.ke/wp-content/uploads/post/National-Payments-Systems-Bill-2026.pdf#page=40). I'm hoping that when it becomes available, Moneypod will be in a position to apply and hopefully get a spot. I'd love to test some of these integrations and see what building a personal finance product in Kenya looks like when accessing financial data is no longer one of its biggest engineering challenges.

It would also make building the web version of Moneypod a lot more interesting. Rather than depending on an Android phone to collect transaction data, users could potentially connect their accounts directly from the web.

For now, I'll continue building around SMS, improving the parsers and working on the parts of Moneypod that will remain useful regardless of where the transaction data comes from.

Hopefully, by the time open banking becomes a reality in Kenya, I'll have a product ready to take advantage of it.

Cheers,  
Max
