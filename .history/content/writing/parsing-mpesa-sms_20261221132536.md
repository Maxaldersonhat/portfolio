---
title: Parsing M-Pesa SMS formats that keep changing
date: 2026-09-16
summary: How Moneypod turns unstructured SMS text into structured transactions.
draft: false
---



One of the things I didn't think would take as much time when building Moneypod was parsing M-Pesa messages. On the surface it looks quite straightforward. You read the SMS, get the amount, the name of the person or business, the date and a few other things, and you have a transaction. Well, it's not that straightforward.

Moneypod reads the transaction messages already on your phone. The problem is that the messages were written for a human to read, not for a program to consume. There's no JSON response with an amount field that I can just pick out.

Take a message like this, for example (I've used made-up transaction details here):

```text
ABC1234567 Confirmed. Ksh500.00 sent to [RECIPIENT] [PHONE NUMBER]
on 18/12/26 at 2:45 PM. New M-PESA balance is Ksh2,500.00.
Transaction cost, Ksh0.00.
```

You can already see three different monetary values in one message. The amount sent, the balance after the transaction and the transaction cost. If all I do is look for a value prefixed with Ksh, I might get the correct one here, but that doesn't tell me much about what the other values mean or whether the next message follows the same structure.

A regular expression like `Ksh([\d,]+(?:\.\d{2})?)` can help extract an amount. But a regex for extracting amounts and a regex for understanding an entire transaction are two very different things.

Then comes the other kinds of M-Pesa transactions. Sending someone money is different from paying a till, which is different from paying a Paybill, withdrawing cash or receiving money. There are also reversals and Fuliza messages to take into account. Some of them contain similar words, but they don't mean the same thing when you're trying to calculate someone's expenses.

The way I think about parsing now is to first establish what kind of message I'm dealing with, then extract the values relevant to that kind of message. I also want the data to end up in a common structure regardless of how the original message was written. An amount should be an amount, whether it came in as `Ksh500.00` or `Ksh1,500.00`. The rest of the app shouldn't have to understand the original SMS format every time it needs to calculate a user's spending.

On one of my imports I had around 10,000 SMS messages, of which roughly 7,900 were relevant. It's a different experience testing a parser against thousands of messages compared to using a few messages you just received that morning. People have years' worth of transaction history on their phones, and an old message might not follow the same format as a new one.

And then there's the question of what to do with the messages that don't match anything. I'd rather have the parser acknowledge that it doesn't understand a message than confidently create a transaction with the wrong amount. It's also why I think keeping a set of anonymised sample messages is useful for testing. Fix one format, run the samples again and see if you've broken something else in the process.

Parsing the transaction is only part of the problem, though. Something I have been thinking about a lot is how nuanced M-Pesa usage is in Kenya. Say I've sent someone Ksh100 on their personal M-Pesa. It could be for bus fare, lunch, repayment of a debt or just money I've given a friend. The SMS doesn't tell me any of that. Moneypod can know that I sent someone money, but it can't always know why.

So there is a distinction between knowing what happened and understanding what the transaction was for. That's where categorisation and user-defined rules come in, and even then there are transactions where the user knows something that the app simply doesn't.

I'm still working on making this better. Part of the challenge of supporting more formats from Airtel Money and banks is keeping the rest of the app from becoming too dependent on the quirks of any one provider. There will always be another SMS format I haven't accounted for. I just want to be able to handle it without breaking the formats that were already working.

Cheers,  
Max
