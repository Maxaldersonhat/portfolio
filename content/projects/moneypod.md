---
title: Moneypod
tier: major
order: 1
period: 2026–present
stack: React Native, TypeScript, SQLite, Bun, Express, PostgreSQL
summary: A personal finance app for Kenya that turns mobile-money SMS messages into categorized transactions and budgets.
draft: false
---

## Why I built it

I started building Moneypod after I lost my job. I needed to be a lot more conscious of how I was spending my money and wanted something that could help me track my expenses and budget for them.

I looked at some of the personal finance apps already on the market. Some were too expensive for me at the time, and others weren't particularly useful in the Kenyan context. Most of my transactions were on M-Pesa, and the thought of manually logging every single one of them was not appealing.

Then I realised that most of the data I needed was already on my phone, in my SMS inbox. Could I build something that would take all those messages and make sense of them? That's how Moneypod started.

## What it does

Moneypod is a personal finance app built primarily for the Kenyan market. It reads transaction messages from M-Pesa, Airtel Money and supported banks and turns them into something you can actually work with.

The app gives you a breakdown of where your money is going, lets you search through transactions, categorise them and set budgets. Over time I've been working on making it less of a dashboard that just tells you how much money you've spent. I want it to tell you something useful about the way you spend your money, and ideally do that before you've exhausted your budget.

One of the things I've had to rethink is how budgeting works. Not everyone gets paid at the end of the month, and not every expense fits into a monthly budget. So I introduced more flexible budget periods, including recurring budgets and budgets with custom start and end dates.

The mobile app is built with React Native and Expo, with TypeScript and SQLite. Most of the transaction processing and storage happens on the device. That was quite important to me from the beginning, given the kind of information the app deals with.

## Parsing the SMS messages

This turned out to be more work than I'd initially anticipated. M-Pesa alone has a number of different transaction types: sending money, receiving money, paying a Till or Paybill, withdrawing cash, Fuliza, and so on. Then there are the different ways banks structure their own messages.

The idea is to identify the kind of transaction the message represents and extract the relevant values, such as the amount, recipient, transaction reference, date and available balance. Those values can then be represented in a consistent format for the rest of the app to work with. For instance, the budgeting logic shouldn't have to know whether Ksh500 was spent through M-Pesa or Airtel Money.

Parsing and categorisation are also two separate problems. If I send someone Ksh100, Moneypod can tell me that I sent money to that person. But was it for lunch, fare or something else entirely? The SMS doesn't contain that context. This is something I've had to keep in mind when working on categorisation and transaction rules.

One of my initial imports involved reading around 10,000 messages, of which roughly 7,900 were relevant. Working with that amount of historical data made me appreciate the importance of accounting for older SMS formats, avoiding duplicate transactions and keeping the transaction list responsive.

## The backend

I didn't want to build a system where the backend needed to receive every transaction just to tell a user how much they spent. Since SQLite is already on the device, a lot of the core functionality can work locally.

The backend is a REST API written in TypeScript using Bun, Express and PostgreSQL. It takes care of the things that need a server, such as user accounts, settings, subscriptions, feedback and account deletion. Authentication uses Firebase authentication and JWT sessions, alongside request validation, rate limiting and CORS configuration.

For subscriptions I integrated Paystack. One of the interesting bits there was handling the payment callbacks. A payment provider can retry a callback, so the backend has to account for the same event arriving more than once. The idea behind the retry and deduplication logic is to make sure the same payment doesn't result in a subscription being applied twice.

I deployed the backend on an AWS EC2 instance with Nginx in front of it, systemd managing the service, and GitHub Actions handling deployment. It's a relatively small setup, which is intentional. At this stage I would rather keep the infrastructure simple and affordable than introduce services I don't have much use for yet.

## Things I had to figure out

One of the more frustrating challenges has been doing things in the background on Android. A personal finance app isn't particularly useful if you can only get a budget alert when you remember to open it. I want Moneypod to be able to recognise new transactions and check whether they've affected a budget even when the app isn't open.

I've been working on background SMS syncing and local notifications, but the behaviour on an emulator isn't always the same as on someone's actual phone. There are battery optimisation settings, background execution limits and the different ways manufacturers handle applications running in the background. It's one of those things that sounds like a small feature until you actually try to make it work reliably.

There have also been the less exciting bits of building a mobile application, such as figuring out Gradle builds, keeping native dependencies compatible with newer Android versions and testing release builds. I've spent quite a bit of time working on things that users will probably never notice, assuming I've done them properly.

## Trade-offs

The biggest trade-off with using SMS as a source of financial data is that Moneypod is dependent on information that wasn't really designed to be consumed by software.

The upside is that I didn't need an integration with every financial institution to get started. The downside is that the app can only work with the transaction messages it has access to. A missing SMS or a change in its format affects the accuracy of the data. And because this approach depends on access to the SMS inbox, the experience is primarily Android-based.

Keeping transactions local also brings its own challenges. It works well for privacy and for using the app without an internet connection, but the moment someone wants to access their finances from their laptop or move to another device, syncing and backups become a much more interesting engineering problem.

Then there's the cost of building and maintaining the product. I'm trying to keep Moneypod affordable, especially because the person using it might be in the same position I was in when I started building it.

## Where it is now

Moneypod went live on the Google Play Store in September 2026. As of mid-December 2026, the backend had recorded 29 registered users. It's still a small product, and a lot of the development at the moment is driven by feedback from those early users.

Two users had already asked me about a web version. That was encouraging because it's something I'd been thinking about myself, but it also gave me an actual reason to look more seriously at it.

## What I'd do differently

If I were starting again, I'd put more emphasis on decoupling the source of the transaction data from the rest of the application. I started with SMS messages because they were the data I had access to, but Moneypod isn't supposed to be an SMS parser. It's supposed to be a personal finance tool.

Whether a transaction comes from an SMS, an uploaded bank statement or eventually an open banking API, the app should be able to use it in much the same way. I'm currently thinking about that as I work towards a web version, better bank statement support and encrypted synchronisation between devices.

I'm also following the developments around open finance in Kenya. If we get to a point where users can securely connect their financial accounts through an API with their consent, that opens up a lot of possibilities for the product.

For now, there's still quite a lot I can do with the data I already have access to. And ultimately, the question I keep coming back to is whether knowing where your money went actually helps you make a better decision about where it goes next. That's the part of Moneypod I really want to get right.

[Visit Moneypod](https://www.moneypod.co.ke)
