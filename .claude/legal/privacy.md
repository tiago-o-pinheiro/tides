# Tides — Privacy Policy

**Last updated:** 2026-11-19
**Version:** 1.16.1
**Contact:** hello@example.com

---

## In short

We've tried to write this in a way you can actually read. Here are the main points:

- Tides stores your mood check-ins, what you write, and the date and approximate place attached to a check-in when you permit location. On Android only, you may also choose an astrology layer and provide birth date, time and place; iPhone does not ask for or display it. A location reading is made only while the app is open. Either phone may provide a precise reading for a place-name lookup performed by its operating system with Apple or the Android device's location provider. Coordinates sent to and newly stored by Tides are rounded to a 0.03-degree grid. Over time, entries with a place form an approximate history of where you wrote. Section 3.4 explains the location choice, recipients, stored places and how to ask us to clear them. We also use the place saved on your account in the anonymous collective-sky count described there.
- **You agree to what this policy describes when you accept our Terms of Use
  and this policy, and that agreement covers information about your
  health.** What you write in Tides can be about your health, and weeks of
  mood check-ins can say something about how you have been, so we treat your
  journal as health information, as a precaution. The condition we rely on
  for it is your explicit consent. A new account gives it by signing in. An
  account made before the version you are reading gives it by tapping
  **Accept** on the screen in the app that shows what changed. It covers your journal, AI
  readings while they are on, and *What Tides notices* if you switch it
  on. If you choose **Not now** instead, you can keep reading your journal
  for 30 days, and after that we delete your account. Tides is for people
  aged 16 and over. **Section 2-bis** explains all of it, including how to
  withdraw.
- There are three ways to sign in, and one of them is new. On Android you
  can use **Google Sign-In**, or an **email address and a password**. On
  iPhone you can use **Sign in with Apple**, Google Sign-In, or an email
  address and a password — Apple is still offered first. With Apple or
  Google we receive your email address, an identifier for the account you
  signed in with, and, where the provider gives us one, your name; **we
  never see your Apple or Google password**, and if you use Apple's **Hide
  My Email** we never learn your real address either. With an email address
  and a password there is no provider in between: you type both, and **we
  hold the password ourselves** — not the password, but a one-way scrypt
  hash of it, from which the password cannot be read back, by us or by
  anyone who took the database. It is the first sign-in secret of yours
  Tides has ever stored, and we would rather say that plainly than let it
  arrive unannounced. Section 3.1 sets all three out, including the one
  Apple credential we store that is not an identifier.
- **So Tides now sends you email, where it never used to.** Three things and
  no others: a six-digit code to confirm your address; a six-digit code to
  set a new password when you have lost yours; and, when somebody tries to
  make a new account on an address that already has one, a short note to
  that address saying so and how to get in. Each of the codes is a number
  you type back into the app — no links to click, no web page, no image
  that reports back that you opened it. There is no welcome mail, no
  newsletter, no digest, no reminder by email and nothing we would call
  marketing, and Section 4 makes that a promise rather than a description.
  The mail is carried for us by **Resend**, which is new to this document
  and is described in Section 6.6-bis; it receives the address and the
  message, and nothing else about you.
- When AI readings are on (the Android default; on iPhone you first choose), we send what you write in an entry to OpenAI in the United States, in separate calls, for four things: to write your daily reading; to read out of the entry a short record of what it was about, including the names of people and places in it and short word-for-word fragments of it; to answer a reply you write beneath your reading, if you write one; and to run a safety check for signs of self-harm. **Section 6.4** lists what each call sends. With AI readings on, a reading may offer one tentative interpretation of a relationship or uncertainty in what you wrote today or earlier; you decide whether it fits. In short: the daily reading receives what you wrote; the mood word you picked and how strongly it applied; the weekday and local time, and how long before or after sunrise or sunset you wrote; the weather around you, in words, and the phase of the moon; and, where an earlier entry from the previous sixty days shares a subject with today's, up to two short passages from it, word for word, together with the titles, openings and questions of your last few readings. The daily reading can also receive up to six labels for themes, people and places drawn from today's entry. If you return to a kept thread, its label and a rough indication of when you kept it go too; a passage from its source entry can be older than sixty days. The call that makes the record receives the entry, the mood word and how strongly it applied, and, as one line, the names of people and places you used in earlier entries. The call that answers a reply receives your entry, the reading you were shown and your reply. Every reply is also sent to the safety check. When OpenAI writes an answer, a further call, made up to twice, checks it against your own words before you see it; it receives your entry, your reply, the answer and, if the reading asked one, its question. Until version 1.14 the daily reading carried, instead of those passages, a comparison with your previous entry and a few facts from your earlier entries; **Section 12** says what changed and why. On Android only, when you leave the entry text empty and astrology is switched on, one short line of sky context goes too; with written words it does not. When AI readings are on, the weekly letter, on Android and on iPhone, sends the week's entries together. **We do not attach your name, your email address, your account identifier, your birth details or your coordinates to any of these calls.** Anything you write yourself, or that a passage or reading we supply repeats from your earlier writing, can still reach OpenAI. Until version 1.5.1, this bullet said what you write was the only thing we send; it was not, and **Section 12** says for how long. OpenAI does not train its models on any of it. You can turn AI readings off at any time in Settings, under **Your data** → **AI readings**; when off, nothing you write is sent to OpenAI. On Android, your weekly horoscope and natal story are written by OpenAI too, but from your chart rather than from your entries; the **Astrology** switch governs those, not this one.
- **You can speak an entry instead of typing it.** New in version 1.16. When you press Speak, your phone records up to five minutes and sends the recording through our server to **OpenAI** in the United States to be written out. **The recording always leaves your phone**, and it needs AI readings to be on: with AI readings off, Speak is not offered. Tides does not store or log the recording on its servers, and OpenAI's published retention table lists no abuse-monitoring retention for the transcription service we use. The words come back into the entry box for you to read and change, and become a saved entry only when you save; unsaved words may be kept on your phone as Section 3.2 describes. To avoid it, write instead of speaking, or switch AI readings off. Section 3.2-quinquies sets it out, including the microphone permission and the 15-minute daily limit.
- **Each day can show what it was about, and take up to two short replies.** New in version 1.14. After you write, the page for that day can show a few labels read from your own words (a theme such as *work*, a person, a place), and you can remove any of them. Each label is stored with the words it came from; the day page shows the labels, and Echoes shows the words beside a theme. It can offer to keep one unfinished thing in view for fourteen days. And you can answer your reading, up to twice: each reply goes to OpenAI's safety check; the first answer may be written by OpenAI, and then gives back what you said and carries no question; a fixed line is used instead when the provider fails or Tides has no capacity at that moment, and a flagged reply gets no answer; the second is always a fixed line that is not written by AI. Labels are read on our server from every entry you write with AI readings on, whichever version of the app you use. On app versions released before this one they are kept and are in your export, but they are not shown, and there is nothing to remove there. Replies and labels are stored with the entry and are read by nobody at Tides; a reply is never used to make the memory record or a label. What you write about other people, a name or *my sister*, can become a label, which is shown to you and to nobody else; the name also stays in your own text and can appear in the readings and replies described below. Switching AI readings off stops new labels and new replies; what already exists stays. **Sections 3.7-quater and 6.4** set it out.
- **On Android, with astrology on, Tides shows a weekly night-sky illustration drawn by AI from that week's sky.** It is the same for everyone and nothing about you goes into it: once a week our server asks OpenAI to draw it from the date and the positions of the sky, and a second call checks the picture. Your phone downloads it from our server, which receives the week and your phone's network address, as it does with every request. **Section 3.6-bis** sets it out. It is introduced in stages; until it reaches your account the app shows four fixed illustrations. The weekly horoscope share card does not use it.
- **Tides can notice how your days change, if you switch it on.** It is off
  until you do: Tides offers it once, in a short introduction after you have
  checked in, and you can switch it on or off at any time in **Settings →
  Your data → What Tides notices**. Over weeks it may see that your days have
  grown heavier or lighter, that a subject or a mood word comes up more or
  less often, or that a subject tends to come on heavier or lighter days. It
  offers that back to you as a sentence you can agree with or set aside. It
  is worked out on our server, **without AI**, from the mood words you chose,
  where they sit on the dial, when you checked in, and the themes in your
  memory records, looking back over the 180 days before. It never reads your
  sentences, and only you see what it finds. **Switching it off erases what
  it noticed at once.** **Section 3.7-ter** explains it.
- There is no analytics library in Tides: no Mixpanel, no Amplitude, no
  PostHog, no Firebase Analytics and no event tracking. **We do count how
  Tides is used**, on our server, from the records it already keeps, on a
  private page that only Tiago sees: sign-ups, how many people come back week
  after week, how many check-ins there are and how many have words in them,
  how often each mood word is chosen, which features are switched on, what
  the AI costs, and which versions of the app are in use. It also lists
  accounts one by one, with their activity and never their content. Counts
  about dreams, memory records, the optional questions and *What Tides
  notices* are not shown when they would describe between one and four
  people. It never shows a sentence you wrote, and it never reads a safety
  flag. **Section 3.15** sets it out. The one new thing kept for it is which
  version of the app your phone runs (**Section 3.8-ter**). Until version
  1.13 this bullet said the only counts we made were two about *What Tides
  notices*. That was not true, and **Section 12** says for how long. The
  drawing on your **You** page is worked out from your entries on
  your phone each time; we do not keep the drawing itself. We do keep the
  memory record in **Section 3.7-bis**; the labels, names, short word-for-word
  fragments, kept thread and replies on each day (**Section 3.7-quater**);
  the facts set beside the daily readings written before version 1.14
  (**Section 3.7**); and, if you switch it on, what Tides has noticed about
  your days (**Section 3.7-ter**). Each is made for you and shown to nobody
  else. Version 1.11 wrongly listed the drawing as kept and said the
  beside-entry facts were not kept; **Section 12** explains both corrections.
  Until version 1.8
  this bullet said "no profile of you", flat, which was wider than the
  truth. We do not run ads. We do not sell your data, and we do not share it
  for advertising; who receives it, and why, is in **Section 6**. We do not
  track you across apps or websites, and Tides never shows you Apple's
  tracking permission prompt, because it has no tracking to ask you to
  allow. Apple's App Store label files two things under a purpose Apple
  calls *Analytics*: the crash and performance telemetry in the next bullet,
  and the counts in **Section 3.15**. That is all the word means there.
- Tides+ (our optional paid subscription) is **switched off at the moment**:
  every account has the depth it holds, at no charge, there is nothing to
  buy, and no free-trial days are granted because none are needed. That is
  not only a commercial fact — it changed who two kinds of processing happen
  to, and **Section 3.11-bis** says exactly what. If Tides+ is offered again, purchases would follow the terms and store flow then shown in the app,
  and we use a service called RevenueCat to confirm a purchase is real and
  keep your subscription active across devices. RevenueCat receives a random
  account identifier and your Tides purchase history — never your name,
  email, or anything you wrote. Nobody at Tides ever sees your card number;
  Apple or Google handles the payment itself.
- We collect anonymous crash reports through Sentry so we know when the app
  breaks, and the app is also configured to send anonymous timing
  measurements of how long its requests take, keeping about one in five. We
  do not attach your identity to either, and the setting that would
  otherwise attach your IP address is switched off in the app's code. A
  crash report does carry the list of requests the app made just before it
  failed, and some of those web addresses can contain the identifier of a
  saved record — never its contents. Section 3.10 sets this out in full.
- On the **You** page Tides **may** offer a short set of questions — six of
  them — about how you have been feeling lately. **They are not switched on
  at the moment: nobody is being asked and nothing has been answered**, and
  **Section 3.2-bis** describes them anyway rather than waiting until the
  day they are. Answering would be your choice,
  you can pass any question, and if you leave before the end we keep nothing.
  There is no score and no result; the answers only give the drawing on that
  page a little more to work with. They never reach OpenAI or any other AI
  provider, and deleting your account deletes them. If you say no, we write
  down that you said no — and nothing else — so that we do not ask you again;
  **Section 3.2-bis** explains all of it.
- You can export your account and journal data in a JSON file from Settings.
  For other personal data we hold, you can ask us by email (**Section 8**).
- You can delete your account from Settings. When you do, your data is
  permanently removed within 30 days.
- If anything in this document feels wrong to you, write to
  `hello@example.com`. A real person answers.

The rest of this document explains these points and the optional dreams, essays and Apple Health features in detail.

---

## 1. Who we are

Tides is built and operated by **Tiago Oliver Pinheiro Oliveira** as a solo
developer, based in Spain. For the purposes of the **General Data Protection
Regulation (Regulation (EU) 2016/679, "GDPR")** and Spain's **Ley Orgánica
3/2018 (LOPDGDD)**, Tiago Oliver Pinheiro Oliveira is the **data controller**
for all personal data processed through the Tides mobile application.

**Contact:**

- Email: `hello@example.com`
- Postal address: Carrer Provença 60, 08901 Hospitalet de Llobregat, Barcelona, Spain
- Country of establishment: Spain
- Supervisory authority: **Agencia Española de Protección de Datos (AEPD)**,
  C/ Jorge Juan, 6, 28001 Madrid, Spain — [www.aepd.es](https://www.aepd.es)

There is no statutory obligation to appoint a Data Protection Officer (DPO)
under Article 37 GDPR for an operation of Tides' size and scope. The contact
addresses above are the channel for any data-protection question.

---

## 2. What this policy covers

This policy describes how we process personal data when you use the **Tides
mobile application** on Android or on iPhone. It applies to the Tides app,
the Tides server (hosted on Railway), and the sub-processors named in
**Section 6**.

The platforms share an account and most server processing, but their available features differ. Astrology, birth-data setup, charts, natal readings, weekly horoscopes, the weekly sky illustration (Section 3.6-bis) and horoscope sharing are available in the Android app only. The weekly letter is written for both and shown on both, except that iPhone shows only one written without the astrology layer. The iPhone app does not show or request them in its screens, even if you previously used them on Android. A data export you request on iPhone keeps the same cross-platform fields and can include historical Android birth and chart fields; Section 8 explains the JSON file and system share sheet. Android has two home-screen widgets; the current iPhone app does not ship a widget (Section 3.2). Dreams and essays are described in Sections 3.2-ter and 3.14. On iPhone with iOS 18 or later, Apple Health writing is optional and described in Section 3.2-quater. On iPhone, the first-use AI sharing choice is shown before any journal view; on Android AI readings remain on for a new account unless switched off. Section 6.4 describes what is sent to OpenAI when they are on.

It does not cover third-party services you reach by following a link out of
Tides, or the settings screens your own phone gives you for the account you
signed in with (your Apple ID settings, or your Google account screen — where
you can change the email attached to your sign-in, or withdraw Tides' access
altogether). Those services have their own privacy policies, which apply when
you are inside them.

---

## 2-bis. Accepting this policy, and the health information in your journal

You agree to the processing this policy describes when you accept the
**Terms of Use** and this **Privacy Policy**. For the information in your
journal that can concern your health, that acceptance is also your
**explicit consent**. This section says when you give it, what it covers,
why we ask for it, how to withdraw it, and what happens if you would rather
not accept a new version.

**When you accept.**

- **A new account** accepts both documents by signing in. The line under
  the sign-in buttons says so — *"By continuing, you agree to our Terms of
  Use and Privacy Policy"* — and opens each of them.
- **An account made before the version you are reading** is shown, in the
  app, a screen that sets out what changed, with **Accept** and **Not now**.
  Tapping **Accept** is your acceptance. Closing the screen without choosing
  either records nothing, and the screen comes back the next time you open
  Tides. Until you choose, your account works as it did before this version,
  under the documents you accepted then.
- **A version of Tides released before the version you are reading cannot
  ask you to accept it.** If that is the version you use, your account keeps
  working as it did, not being asked deletes nothing, and you are asked the
  first time you open a version that can. A version released for an earlier
  version of these documents can still show you the screen for that version
  if you have not answered it yet; what you choose there counts for that
  version, and you are asked about this version later, in a version that can
  show it.

**What your acceptance covers.** The processing this policy describes for
three things:

1. **Your journal**: your check-ins, the words you write, your dreams if you
   keep them, and what Tides works out from them for you to see (**Sections
   3.2, 3.2-ter, 3.7, 3.7-bis and 3.7-quater**) (including the labels, names of
   people and places, kept thread and replies on each day), and the totals
   across all of Tides that we count from them (**Section 3.15**).
2. **AI readings**, while they are switched on (**Sections 6.4 and
   6.4-bis**): the daily reading, the record and labels read from each entry,
   the answer to a reply, the weekly letter, and the safety check. When you choose Speak, your recording is also sent through our server to OpenAI for transcription before you save an entry, as Section 3.2-quinquies describes.
3. **What Tides notices**, if you switch it on (**Section 3.7-ter**).

It does not replace the separate choices Tides asks you to make about
location permission, notifications, astrology and birth data, Apple Health
and the optional questions. Each of those keeps its own choice and its own basis,
described in its own section.

**Why we treat your journal as health information.** What you write can say
anything, including how your body or your mind is doing. The safety check
in **Section 6.4-bis** reads it for signs of self-harm, and the memory record
in **Section 3.7-bis** can note a theme such as *sleep* or *how your body
feels*. Those can plainly concern your health. Whether weeks of mood words on
their own are health information is less settled: one mood word is
ordinary, but a pattern across weeks can suggest how someone has been. We do
not wait for that question to be settled. **As a precaution, we treat your
whole journal — what you write and the moods you record — and what Tides
works out from it about you, as data concerning health**
under **Article 9 GDPR**, and as sensitive personal data under **Article 5,
II LGPD**. That is our choice to protect it more. It is not a finding about
you, and it is not a claim that a court has said this of every mood journal.

**The legal basis.** Each section of this policy names the **Article 6
GDPR** basis for its own processing. For the information that can concern
your health, the condition we rely on is your **explicit consent under
Article 9(2)(a) GDPR**, given when you accept the Terms of Use and this
policy. For people in Brazil, it is your consent under **Article 11, I
LGPD**, given the same way. The Terms of Use set this consent out in a
section of its own (**Section 1-bis** of the Terms). Nothing in this section
changes what **Sections 6.2, 6.4-bis, 7.1 and 11** say about transfers
outside the EEA and Brazil.

**Keeping your journal is the service.** Keeping your journal is what Tides
does, so this consent is a condition of using Tides for the journal itself. AI readings and *What Tides notices* are not conditions:
each has its own switch, and Tides works without either.

**Withdrawing your consent** (**Article 7(3) GDPR**; **Article 8, §5
LGPD**). Withdrawing is as open to you as giving it was. It does not make
unlawful what we did before you withdrew.

- **AI readings**: turn them off in **Settings → Your data → AI
  readings**. Nothing more you write is sent to OpenAI, and no new memory
  record is written (**Section 3.7-bis**).
- **What Tides notices**: turn it off in **Settings → Your data**. What it
  noticed is erased at once (**Section 3.7-ter**).
- **Your journal**: use **Delete account** in **Settings → Your data**, or
  write to `hello@example.com` and say that you withdraw your consent.
  Either way we delete your account and everything in it, as **Delete
  account** does. If you want a copy, use **Export my data** first (**Section
  8**).

**If you choose Not now.** This applies only to an account made before
version 1.12, or before a later version that asks again.

- You can keep reading your journal, export it, and delete your account. On
  a version of Tides that shows the screen, you cannot write a new entry
  until you accept: touching the place where you would write brings the
  screen back, and so does a line under **Terms and privacy** in
  **Settings**.
- We record the date you chose **Not now**. **30 days after that date**,
  unless you have accepted in the meantime, we delete your account and
  everything this policy describes as kept with it, the same way **Delete
  account** does: from the live database at once (**Section 5**). The app tells you this once, when you choose **Not
  now**. We send no email and no reminder, and no date or countdown is shown.
- If you choose **Not now** more than once, the 30 days still count from the
  first time.
- If you accept within the 30 days, nothing is deleted and the date is
  cleared.
- A version of Tides released before the version you chose **Not now** on,
  on another phone, cannot show that screen, and it may still let you save
  new entries. Everything on the account, including anything saved that way,
  is deleted at the end of the 30 days.

**The record we keep of your answer.**

- **What.** Three fields on your account: the version of these documents
  you accepted (`termsAcceptedVersion`), when you accepted it
  (`termsAcceptedAt`), and, if you chose **Not now**, the date you did
  (`termsDeclinedAt`). For a new account, the first two are written when the
  account is created, with the version current at that moment.
- **Why.** So that we can show what you agreed to and when, and so that the
  30 days above have a date to count from.
- **Lawful basis.** For the acceptance, **Article 6(1)(c) GDPR**, read with
  **Article 7(1)**, which requires us to be able to show that you consented.
  For the date you chose **Not now**, **Article 6(1)(b)**, because it is the
  date the Terms of Use count the 30 days from.
- **Where stored.** On your account, in the Postgres database on Railway
  (**Section 6.2**).
- **How long.** As long as your account exists. It is deleted with it.
- **In your export.** All three fields are in your data export (**Section
  8**).

**Age.** Tides is for people aged 16 and over (**Section 10**).

---

## 3. The data we collect, why, and the legal basis

We use the structure required by Article 13 GDPR: for each category of
personal data, we name *what* we collect, *why* we need it, the *lawful
basis* under Article 6 GDPR, *where* it is stored, and *how long* we keep it.

### 3.1 Account identity

**What.** Your email address, an identifier for the account you signed in
with, your display name where we are given one, the language Tides is set to
(taken from your phone when the account is created, and changeable in
**Settings**), the theme you choose in **Settings**, and which of the four
reading styles
you have picked for your daily reading (**Settings → Reading**).

Which identifier we hold depends on how you signed in, and what you can sign
in with depends on your phone:

- **Google Sign-In** — offered on Android and on iPhone. We receive your
  email address, your name, and your Google account identifier (the `sub`
  claim from the verified Google ID token).
- **Sign in with Apple** — offered on iPhone only. We receive your Apple
  account identifier (the `sub` claim from the verified Apple identity
  token, stored as `appleId`), an email address, and your name **only
  once**, at the very first authorization. Where Apple gives us one, we also
  store a **revocation token**, which is described further down and is the
  one item in this section that is not simply an identifier.
- **An email address and a password** — offered on both. There is no
  provider here and nobody tells us it was you: you type an address, you
  choose a password, and we store **a one-way scrypt hash of that password**
  (`passwordHash`), the time it was last set (`passwordUpdatedAt`), and the
  time you confirmed the address (`emailVerifiedAt`). We do not store the
  password. A scrypt hash is deliberately slow and memory-hungry to compute,
  which is what makes guessing at it expensive rather than instant, and it
  cannot be turned back into what you typed — not by us, not by anyone who
  took a copy of our database. The confirmation and the recovery of that
  password work by six-digit code, described in its own subsection below and
  in **Section 3.8-bis**.

Sign in with Apple is not available on Android. Apple's App Store rules
require an app that offers a third-party sign-in to offer Sign in with Apple
alongside it, so on iPhone it is there and is presented first. Which of the
three you use is yours to choose, and none of them changes anything else in
this document: the same journal, the same data, the same rights.

**Why.** To create and maintain your account, to authenticate you on
subsequent sessions, to send your data back to the device you sign in from,
to set your in-app language to the one you chose, and to write your daily
reading in the reading style you picked.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract* (you
asked us to host your journal, we need an account to do that). For the
language, the theme and the reading style, also Article 6(1)(a) —
*consent*, because you can change any of them at any time without
consequence. The Apple revocation token
rests on a different basis, stated where it is described below.

**What we never receive from Apple or Google.** Your password there. And
nothing else from the account either: not your contacts, your calendar, your
photos, your files, your other apps, or your activity anywhere outside Tides.
Tides asks each provider for identity and nothing more — an email address, a
name, an identifier — and it cannot read or act on your Apple or Google
account. That is unchanged by the third way of signing in: a Tides password
is a Tides password, it is unrelated to your Apple or Google one, and if you
have used the same password in both places we would not be able to tell.

**The only email Tides sends you.** Until version 1.9 of this document, the
honest answer here was *none* — Tides had no password, so it had nothing to
confirm and nothing to reset, and an address on your account was a name for
it rather than a way to reach you. That has changed, and this paragraph is
the change. There are exactly three things Tides can now send you, and every
one of them answers something that happened in the app a moment earlier:

- **A code to confirm your address**, when you create an account with an
  email address and a password.
- **A code to set a new password**, when you tell us you have lost yours.
- **A note saying you already have an account**, sent only when somebody
  tries to create a new account on your address. It says the account is
  already there and how to get into it — with Apple or Google if that is how
  you signed in, or with the forgotten-password route if you have a
  password. It never contains a password, and nothing about your account
  changes because it was sent. This one exists for a reason worth stating
  rather than hiding: when somebody types your address into the sign-up
  screen, the screen tells them nothing at all (see below), so the only
  honest place to say *"there is already an account here"* is the mailbox
  that owns it.

That is the whole list. There is no welcome mail, no newsletter, no digest,
no reminder, no announcement and nothing promotional — **Section 4** states
that as a commitment rather than as a description of today, and the list
above can only grow by our changing this document first. Each message holds
a six-digit number and the plainest possible explanation of what it is for.
It carries no link to click, no attachment, no image, and nothing that
reports back to us whether you opened it.

**Two things about the mail itself that you should hear from us rather than
work out.** First, email is not private in the way the rest of Tides is: the
message passes through whoever runs your mailbox, and they can read it, as
can anybody else who can open your inbox. Second, we do not send it
ourselves — a company called **Resend** sends it for us, on our instruction,
and receives your address and the message in order to do so. **Section
6.6-bis** describes exactly what it gets, where it is, and what it may do
with it.

**Where this leaves the rest of the paragraph that used to be here.** An
address on your account is still, for most people, a name for the account
rather than a channel: if you sign in with Apple or Google and never set a
password, Tides still sends you nothing at all.

**Where stored.** Postgres database on Railway. See **Section 6** for the
hosting region and the cross-border-transfer mechanism.

**How long.** Until you delete your account. See **Section 8** for deletion
mechanics.

#### If you sign in with an email address and a password

**What we hold, and in what state.** Your address; a **scrypt hash** of your
password, with a random salt unique to you and a version marker so that we
can strengthen the hashing later without locking anybody out; the time the
password was last set; and the time you confirmed the address. The password
itself is never written to our database, never written to a log, and never
held in our server's memory for longer than the moment it takes to check it.

**Confirming your address.** When you create an account this way we send a
six-digit code to the address you typed, and you type it back into the app.
Until you do, the account is unconfirmed. The code is short-lived — it stops
working within minutes — and it can only be tried a small number of times
before it is refused, which is what keeps someone from guessing their way in.
**Section 3.8-bis** describes what we store while a code is live, and how
quickly it goes.

**If you forget your password.** The same mechanism in reverse: you ask for a
code, we send one, you type it back and choose a new password. We cannot tell
you your old one, because we do not have it.

**We do not tell anyone whether an address has a Tides account — including
the person asking.** When you ask us to create an account or to send a
recovery code, the app's answer is the same whether or not that address is
already known to us, and so is the time the answer takes to arrive. This is
deliberate and it is worth explaining rather than leaving as a curiosity of
the interface. Tides is a journal about how people feel; *whether a
particular person uses it* is itself something private about them, and an
answer that varied would let anybody with an email address find out. So the
answer does not vary. The practical consequence for you is small but real:
if you ask for a recovery code and none arrives, the most likely reason is
that the account is under a different address, or that you signed in with
Apple or Google and have no password to recover. Write to
`hello@example.com` and a person will help you.

**What happens if you already have an account with that address.** Tides
keeps one account per person, not one per way of getting in. If you already
signed in with Apple or Google on that address and you ask to set a password
on it, we do not quietly create a second journal, and we do not attach a
password on the strength of a form anybody could have filled in. The mail
that arrives tells you the account exists and how to get into it; the app's
answer on screen is the same one everybody gets.

**And the other way round, which has a consequence we would rather state.**
If somebody typed your address into Tides, chose a password and never
confirmed it, and you then sign in with Apple or Google on that same
address, **a pending registration is discarded, and the password that was
waiting on it never becomes anything** — the codes still outstanding for it
go at the same moment, and the account is yours. Nothing of theirs remains
and they cannot get in. If you were the person who started it, the effect is
that a password you chose but never confirmed never took effect, and you
would set a new one. We would rather you read that here than discover it.

#### If you use Apple's Hide My Email

When you sign in with Apple you can choose to keep your address to yourself.
Apple then hands Tides a **private relay address** ending in
`@privaterelay.appleid.com`, generated for Tides alone, and **we never learn
your real email address**. The relay address is what we store, what appears
in Settings, and what sits on your account everywhere this policy says
"email".

Mail sent to a relay address is forwarded to you by Apple, which means Apple
can see that it was forwarded. In practice we send nothing to it: the
messages described above exist only for an account with a password, and an
account you reach with Sign in with Apple does not need one. The relay is,
for our purposes, an identifier rather than a channel — and it stays one
unless you choose to set a password, at which point the codes in **Section
3.8-bis** would reach you through Apple's forwarder like any other mail.

Two consequences are worth knowing:

- **If you later switch the relay off**, or remove Tides altogether from
  *Settings → your name → Sign in with Apple*, your Tides account is
  unaffected and keeps working. Tides recognises you by the Apple
  identifier, not by the address, and it does not re-read your email from
  Apple after your account is created — so the relay address stays on your
  account, exactly as it was, until you delete the account. What stops is
  mail to that address, which is mail we do not send.
- **It makes you harder for us to recognise by email.** **Section 8** says
  that where we cannot satisfy ourselves a request is coming from the
  account holder, we may ask you to confirm from the address on your
  account. A relay address makes that awkward. If you write to us from an
  address we do not hold, say so; we will ask you for something only the
  account holder could know — the date of your first entry, for instance —
  rather than refuse you a right because of how you chose to sign in.

#### The name Apple gives once, and how to change it

Apple returns your name **only at the very first authorization**, and
nothing on every sign-in after that. So: if you shared your name at that
first sign-in, Tides stores it then. If you declined, Tides stores no name and does not ask you for one; you can add one at any time in Settings → Account → Name. Until version 1.15 this sentence said that onboarding asked everyone for a name; that screen no longer exists.

Because Apple never sends it twice, the app takes one precaution worth
naming: at that first authorization it writes the name into your phone's own
encrypted secure storage *before* sending it to our server, and erases it
from there as soon as the server has it. If the sign-in fails halfway — no
signal, server unreachable — the name survives on your device for the retry
instead of being lost for good. It is kept only for that, only until the
next successful sign-in, and it never leaves your phone except as part of
the sign-in it was captured for.

After that, Apple cannot give it to us again, and Tides never overwrites a
name it already holds with anything a provider later sends. That has a
consequence for your **right to rectification (Article 16 GDPR)** which we
would rather state than leave you to work out: **your own edit is the route,
and it is the only route.** Settings → Account → Name. A name you set there
always wins, and nothing from Apple or Google can displace it.

#### Your Apple identifier is scoped to Tides

The identifier Apple gives us is stable — the same value every time, which
is how we recognise your account — but it is **specific to this developer's
apps**. It is not a cross-app or cross-company identifier: another developer
signing you in with Apple receives a different value, and ours cannot be
used to look you up anywhere else. It is not your Apple ID either: it
contains neither your name nor your email, and it cannot be used to sign in
to anything.

#### The revocation token — a credential we hold, not an identifier

This one deserves its own careful paragraph, because it is the only thing in
Tides' database that has *power* rather than just meaning.

Apple requires that an app offering Sign in with Apple and in-app account
deletion must, when you delete your account, tell Apple to revoke the
authorization you gave it. Doing that needs a token that can only be
obtained at the moment you sign in. So at your first Apple sign-in our
server exchanges the one-time authorization code Apple hands the app for a
**refresh token**, and keeps it on your account (`appleRefreshToken`).

- **What it can do.** Together with a signing key only our server holds, it
  can call Apple and revoke Tides' authorization for your Apple account.
  **That is the only thing we ever use it for.**
- **What it cannot do.** It is never used to sign you in, never used to read
  anything from your Apple account, never sent to your phone, and never
  shared with anyone. Tides mints its own sessions (**Section 3.8**) and
  does not go back to Apple after the first check.
- **Where it is stored, and in what state.** In your row of our Postgres
  database on Railway. **It is stored as Apple issued it — in plain text in
  that column, not separately encrypted by us, and not hashed.** It cannot
  be hashed: the whole point is to replay it to Apple later, and a one-way
  hash cannot be replayed. What protects it is the database's own encryption
  at rest (**Section 6.2**), TLS in transit, and the access limits in
  **Section 9** — and nothing else. We would rather say that plainly than
  let the word "token" imply a protection it does not have.
- **Lawful basis.** Article 6(1)(f) GDPR — *legitimate interest*. The
  interest is twofold: being permitted to distribute Tides on the App Store
  at all, which requires this, and making your deletion effective at Apple
  and not only here. It is necessary rather than convenient, because Apple
  provides no other route and the token can only be obtained at sign-in.
  Weighed against that, the intrusion is a single opaque string that is
  never used to authenticate you, never used to learn anything about you,
  and never seen by anyone outside our database. We consider the balance to
  favour processing. You have the **right to object** under **Section 7** —
  though objecting means we could not carry out the revocation for you, and
  removing Tides in *Settings → your name → Sign in with Apple* would be
  yours to do.
- **How long, and what happens at the end.** Until you delete your account.
  At that moment it is used once — to tell Apple to revoke — and then
  destroyed with the row. **If Apple's revocation call fails, your deletion
  goes ahead anyway.** We will not hold your erasure hostage to Apple's
  uptime. When that happens we record the failure in our own server log,
  against your account identifier, so that we know it happened; the token
  goes with the row, so the call cannot be retried, and removing Tides'
  authorization is then yours to do in *Settings → your name → Sign in with
  Apple*.

#### What stays on your phone, and the check that signs you out

Two small things related to Apple sign-in are kept **on your device only**,
in the same encrypted secure storage the app uses for your sign-in tokens —
the Keychain on iPhone — and **neither is ever sent to our server**:

- **Your Apple identifier**, so the app can ask iOS whether the
  authorization you gave Tides is still good. We already hold this
  identifier on the server too; the copy on the phone exists because the
  question has to be asked on the phone.
- **The name Apple gave once**, briefly, for the reason described just
  above, and erased as soon as our server has it.

Both are deleted when you sign out, and both go when you uninstall Tides.

**What the check is for.** If you remove Tides from *Settings → your name →
Sign in with Apple*, iOS tells the app so — immediately if Tides is open,
and at the next launch if it was closed. When that happens **Tides signs you
out on the device**, rather than leaving you in a session that rests on an
authorization you have withdrawn. That is a sign-out, not a deletion: your
account and everything in it stay exactly where they are, and deleting them
is a separate act you take in Settings (**Section 8**). The check runs
against Apple's own system on your phone; it sends nothing to us and nothing
to Apple's servers.

#### If you sign in more than one way

Tides keeps **one account per person**, not one per sign-in method. If you
signed up with Google and later sign in with Apple using the same email
address — and Apple tells us that address is verified — we attach the Apple
identifier to the account you already have. Same journal, same entries,
nothing duplicated. It works the same way in the other direction, and the
subsection above describes what happens when a password and a provider meet
on the same address.

That matching is done by comparing the address the provider gives us against
the address already on your account. It is a small processing step, and we
name it rather than let you find it: the comparison is all we do with the
address, and it produces either a match or a new account.

Two limits, both worth knowing before you rely on it:

- **A Hide My Email relay will not match.** A relay address is not the
  address on your Google account, so it will not find an account you already
  have, and Tides will create a **second, separate** account with its own
  journal. If that happens and you meant to have one, write to
  `hello@example.com`.
- **If Apple tells us the address is not verified, we refuse the sign-in**
  rather than join two accounts on an unverified claim. You see a sign-in
  error, not a merge.

### 3.2 Your journal entries

**What.** Each mood check-in stores: an intensity value (1–5), a descriptor
word you picked from a fixed list, free text in your own words
(up to 5,000 characters), and the timestamp at which the entry was
created. Until version 1.14 this said the free text was one short sentence; wherever this policy says "entry text" it means whatever you wrote in that field, however long.

**Why.** This *is* the product. The mood entries are the journal Tides is
designed to keep for you. Without them, the app has nothing to show you on
the Journal screen.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*. For
the information in your journal that can concern your health, which we
treat as all of it, also **Article 9(2)(a) GDPR — your explicit consent**,
given when you accept the Terms of Use and this policy (**Section 2-bis**).

**Special-category data (Article 9 GDPR).** The free-text field of an entry can
contain whatever a user chooses to write into it, including statements that
touch on physical or mental health, religious or philosophical beliefs, or
sexuality. **We do not profile you for analytics or advertising, and we
build no picture of you to sell or to decide anything with.** Until version
1.11.1 this sentence went on to say that we draw no health inferences beyond
the safety check in **Section 6.4-bis**. That was not accurate. Some of what
Tides works out from your own entries says something about how you have been
over weeks: one of the short lines on **Journal** and **Echoes** compares
the mood words of your recent check-ins with the ones before them, and the
memory record in **Section 3.7-bis** notes a mood and up to three themes for
an entry, such as *sleep*. Under the precautionary reading of Article 9 set
out below, we treat those as information about your health, whatever we
intend by them. Each is made for you, shown to nobody else, and decides
nothing. There is a picture of you that we *do* build, though, and we would
rather name it than leave the sentence in bold above to be read more widely
than it should be: the drawing on the **You** page is made automatically
from your own mood check-ins — and, if you gave them, from the optional
answers described in **Section 3.2-bis**. Under **Article 4(4) GDPR** that
is profiling, so we call it profiling rather than reach for a softer word.
It is made for you, it is shown to you, and it is shown to nobody else. It
decides nothing: it grants you nothing, withholds nothing, prices nothing,
and ranks you against nobody — so it is **not** an automated decision under
**Article 22 GDPR**.

There is a second thing we derive from your entries and keep, and this
version of the policy describes it for the first time: a short record of
what each entry was about, so that your daily reading can hold some memory
of the entries before it. Like the drawing, it is profiling under **Article
4(4) GDPR** and we call it that; like the drawing, it is made for you, it is
shown to nobody else, and it decides nothing. **Section 3.7-bis** sets it
out in full — what is in it, whose account it happens on, how we treat it
under Article 9, and the three different ways to stop it or have it removed.
Until version 1.8 no part of this document mentioned it, and **Section 12**
says for how long.

A third thing is worked out from your entries when a daily reading is
written from what you write, and — like the memory record — it is kept: a
few plain facts about your own recent entries, such as when you last chose
the same mood word, whether your last few entries were felt more or less
strongly than today's, and a subject that has come up in several entries
this month. They are computed on our server from entries you already saved,
and then sent as one line to the model that writes your reading (**Section
6.4**, *Beside your entry*); they exist so that the reading can set one of
those facts beside what you wrote, rather than meet you new every day. We do
not keep the line as it was sent, but the facts in it are stored with the
reading they were worked out for, as part of the context kept with it
(**Section 3.7**). They are in your data export, and they are kept as long
as that reading is: until you delete your account, or until you ask us to
delete the entry (**Section 8**). Until version 1.11.1 this paragraph said
they were not kept and not stored as anything of their own, and **Section
12** says so. It is an automated look at your own behaviour across entries,
so under **Article 4(4) GDPR** it is profiling too, and we call it that for
the same reason as the other two. Like them it is made for you, shown to
nobody else, and decides nothing. And it counts nothing against you: there
is no streak in it, no run of days, no tally of the days you did not write,
and no line that says you have not.

From version 1.14, a daily reading written from what you write no longer
carries that line of facts, and no longer carries a comparison with your
previous entry. It is given up to two short passages from your earlier
entries instead (**Section 6.4**). The facts already stored with readings
written before 1.14 stay with them, for as long as those readings are kept.

A fourth thing is worked out from your check-ins, **only if you switch it
on**: *What Tides notices*, which looks across weeks of your check-ins for a
few kinds of change and offers each one back to you as a sentence you can
agree with or set aside. It is worked out on our server without AI, from the
mood words you chose, where they sit on the dial, when you checked in, and
the themes of your memory records; it never reads what you write. It is
profiling under **Article 4(4) GDPR** like the other three, it is kept while
it is switched on, and switching it off erases it. **Section 3.7-ter** sets
it out in full.

A fifth thing is worked out from your entries, new in version 1.14: when an
entry has writing, Tides reads out of it a few labels (up to three themes
from the fixed list of twenty-two in **Section 3.7-bis**, up to four people
and up to three places), each with the short fragment of your own words it
rests on, and shows them back to you on that day. It is automated processing
of your own entries to say what they are about, so under **Article 4(4)
GDPR** it is profiling and we call it that. Like the others, it is made for
you, shown to nobody else, and decides nothing: it is not a score, it is
never given a name for your mood, and you can remove any label. **Section
3.7-quater** sets it out in full.

**Other people in what you write.** What you write can name other people, a
friend, a parent, a colleague, *my sister*, and say things about them,
including about their health or their private life. It is part of your
journal and we treat it as this policy treats the rest of your journal
(**Section 2-bis**). We do not contact the people you write about and we ask
nothing of them. Where labels are on (**Section 3.7-quater**), Tides also
stores each name or relation it recognises as a label on your account, with
the words you used, so that it can show it back to you. A label is shown only
to you. Labels are scoped to your account: they are not matched with other
accounts or with anyone outside Tides, and we do not use them to build a
profile of that person. Names of other people can remain in your journal text
and in the labels, threads, readings and replies described in this policy. A
name goes to OpenAI where **Section 6.4** says so. We cannot tell the people you write about that
they appear in a journal we hold, because we do not know who they are or how
to reach them, and trying would be disproportionate (**Article 14(5)(b)
GDPR**); this paragraph is the information we can give them. If you believe
you are named in a journal held by Tides, write to `hello@example.com`:
we will answer under **Articles 15 to 17** as far as we can without
disclosing someone else's journal, and say why where we cannot.

We are mindful that,
under the Court of Justice of the European Union's broad reading of "data
concerning health" in **C-184/20 *OT* (1 Aug 2022)** and **C-21/23
*Lindenapotheke* (4 Oct 2024)**, data from which information about health
can be *inferred* qualifies as Article 9 special-category data — some
likelihood rather than absolute certainty of the inference suffices, and
the controller's intention and the accuracy of the inference are irrelevant
to that classification. The safety check in **Section 6.4-bis** is the one
place where Tides reads what you write for signs of risk; both the
entry text *and* the derived self-harm signal are treated as Article 9
data there. That signal is not the only thing derived from what you write:
the memory record in **Section 3.7-bis** is drawn from it too, and we treat
that record as Article 9 data as well. Until version 1.11.1 this passage called
the safety check the one place where we derive a health-relevant signal from
what you write.

On Android, AI readings are on in a new account unless switched off. On iPhone, the first-use screen asks whether to allow them before the journal opens, and Settings lets you change the choice later. Until version 1.12 this paragraph said that neither choice by itself settled the separate Article 9 condition for special-category text and the safety flag, and **Sections 3.7-bis and 6.4-bis** called that condition unresolved. Since version 1.12 the condition we rely on, for your journal, the safety check and the memory record alike, is your explicit consent under **Article 9(2)(a) GDPR**, given when you accept the Terms of Use and this policy (**Section 2-bis**). Turning AI readings off withdraws it for what you write from then on.

Alongside that safety check, we use what you write to write the reading and
make the memory record (**Sections 6.4 and 3.7-bis**). We also compare words
in earlier entries with their saved keywords to find the recurring
subject described above, and keep the context with the reading (**Section
3.7**). If you do enter sensitive content, your **right to erasure** in
**Section 7** is unconditional and immediate, and exporting + deleting your
account removes that content from our database within 30 days.

**Where stored.** Postgres database on Railway, in the `MoodEntry` table.
**Copies can also rest on your phone.** The app keeps encrypted copies of entries it has loaded so Today, the Journal and Echoes can open without waiting for the network. The entries are kept with the readings, labels and threads shown beside them. An entry saved offline waits in an encrypted outbox until it is sent. These copies are cleared when you sign out, delete your account from the app, or uninstall it.

**Unsaved words can also rest on your phone, in four ways.** All four are encrypted copies of the same kind, under a key in secure storage (**Section 9**). These copies are kept locally and are not uploaded as drafts, and Tides does not read them for anything but to give them back to you. Words kept after an outbox conflict (the third way) may already have been sent to our server in the attempted save; edits made while that save was pending may not have been sent.

1. If you close the writing screen on a new entry, or on an edit of an entry already saved, Tides offers to **keep it for later**. Only if you choose that are the unsaved mood, intensity and words held. If you were continuing a kept thread (**Section 3.7-quater**), its identifier and label are held with them.
2. If the app goes to the background while words are still unsaved on the writing screen, Tides keeps them without asking, because the system may close the app while it is in the background and the words would otherwise be lost.
3. If an entry waiting in the outbox is sent and the server already holds another entry for that day, Tides stores your unsaved words on the phone, tied to that day, so that you can carry on writing them or delete them.
4. If you leave an edit of an earlier day unfinished and that day has ended, Tides sets the unsaved words aside in the same way.

**Dreams have a store of their own.** If a dream you wrote offline reaches our server and a different dream is already saved for that night, Tides stores the unsaved words of that dream on the phone, in a separate encrypted store of the same kind, tied to that night. They are shown on that night's dream page until you carry on writing them or let them go. They are never added to an entry, they are not uploaded as a draft and they are never sent to OpenAI. The words of the attempted save travelled to our server, which refused it because that night already had a dream and stores nothing from a refused save; words typed after that request, while the save was queued, may never have been sent. They are erased when you carry on and save, let them go, sign out or delete your account from the app. There is no other time limit, and uninstalling Tides removes them. Apart from this case a dream has no draft: if you close the dream page without saving, nothing is kept (**Section 3.2-ter**).

Such a copy of an entry's words is erased when you save it, delete it, sign out or delete your account from the app. The third and fourth kinds stay until you carry on writing them or delete them; there is no other time limit, and uninstalling Tides removes them. Until version 1.14 this paragraph said that an unsaved draft was held only if you chose to keep it, and only for an edit of an entry already saved. Until you save, the server holds the last saved entry, or none.

**How long.** Until you delete your account, or, if you chose **Not now**
on a new version of the Terms of Use and this policy, until 30 days after
that, unless you accept first (**Section 2-bis**). The app does not
currently offer deletion of individual entries; **Delete account** in
Settings removes everything, and you can ask us to delete specific entries
by email (**Section 8**) at any time.

**Home-screen widgets (Android only).** Android offers a sky widget and a Today mood widget; the current iPhone app does not ship a widget. The Today widget uses the mood and intensity you chose. Neither widget shows your entry text or makes its own network request. They read a small on-device file prepared by the app, cleared when you sign out. A widget appears only if you place it on your home screen, where someone looking at your phone may see it; removing the widget removes that surface.

### 3.2-bis The few questions we may offer (optional)

**This is not switched on at the moment.** The questions described in this
section are built but not offered: nobody is asked, nothing is answered, and
no record of the kind described below exists on any account. We describe them
here anyway, rather than waiting, because the day they are switched on you
should already be able to read what they are — not find out afterwards.
Everything below is written in the present tense because it is what will be
true when they are offered, and the lawful bases named in it — including the
**Article 9(2)(a)** explicit consent — apply if and when they are, and not
before. **If we switch them on, we will change this paragraph before we do**,
with a new version number and the notice described in **Section 12**.

**What.** On the **You** page Tides may offer a short set of questions —
**six** of them — about how you have been feeling over a recent stretch of
your life. You choose whether to answer them. You can pass any question and
carry on, and you can leave at any point. If you leave before the end,
nothing is kept: your answers are written down only when you reach the last
card and confirm there that you want us to keep them. Sending the app to the
background in the middle discards them too.

**If you say no, we write down that you said no — and nothing else.** We name
this rather than leave it to be inferred, because the paragraph above is about
your answers and you should not have to wonder whether a refusal is treated
differently. Declining writes no answers: there are none, and none are ever
sent. What it does write is the decision itself, on your account — **that you
were asked and answered, when, which version of the permission wording you
were shown, and which of the two answers you gave**. Three fields, and no
fourth. Nothing about how you feel is among them.

**Why we keep it.** So that we can honour it. A refusal we did not record
would be a refusal we could not act on: the offer would come back the next
time you opened the **You** page on another phone, or on the same phone after
a reinstall, and you would have to say no again. Recording the decision is
what stops the asking. Where the answer was yes, the same three fields are
also how we can show that we asked you properly and what wording you agreed
to, which **Article 7(1) GDPR** requires of us.

**Lawful basis for that record.** **Article 6(1)(f) GDPR — legitimate
interest.** The interest is ours and yours together, and it is a narrow one:
not asking you again for something you have already declined. We weighed it
against your privacy before keeping it. The record says that you decided and
what you decided; it says nothing about your health or your feelings, so it
is **not** Article 9 data — a refusal to answer questions about how you have
been reveals nothing about how you have been.

**Your right to object (Article 21).** Because this record rests on a
legitimate interest, you can object to it, by writing to
`hello@example.com`. We will erase it. We would rather tell you what
follows than let you discover it: once the record is gone, nothing is left
telling us not to make the offer, so the offer can appear again. If what you
want is to be left alone about this permanently, the record is the thing that
achieves it.

**How long we keep it, and where you can see it.** For as long as your
account exists. **Deleting your account deletes it**, out of the live database immediately (**Section 5**).
It is in your data export (**Section 8**), as `questionsConsentStanding`,
`questionsConsentAt` and `questionsConsentVersion`.

Beyond that record, nothing changes. Nothing about Tides works differently
after a refusal, no message follows it, no one is told that you refused, and
nothing you did or did not answer is passed to anybody. The record is
counted with everyone else's on the page described in **Section 3.15**: how
many accounts said yes, said no or were never asked. A number there that
would describe between one and four people is not shown.

**Why.** The drawing on the **You** page is made from your own check-ins.
Your answers give it a little more to work with, so it settles into something
truer sooner. That is the only thing they are for.

**Lawful basis.** **Article 6(1)(a) GDPR — consent**, together with **Article
9(2)(a) GDPR — explicit consent**, because answers about how you have been
feeling are data concerning health under Article 9. We ask for that
permission on its own screen, before the first question, and we do not take
it from anything else you have agreed to: not from signing in, not from
accepting this policy, and not from the Terms of Use. If you do not give it,
nothing about Tides works any differently and we do not ask again.

**How that permission would be withdrawn, stated exactly.** There is **no
control inside the app** for it, and we would rather name the absence than
let the word *withdraw* imply a button. Two routes do the whole of the work:
write to `hello@example.com` and we delete the answers — without asking
why, and without touching anything else — or use **Delete account** in
Settings, which deletes them along with everything else Tides holds for you.
Withdrawal is as easy as giving the permission was in the sense **Article
7(3) GDPR** requires: one message, no reason, no form, and we answer it
ourselves.

**What these questions are not.** They are not a test, not a screening, not
an assessment, and not a diagnosis. They are not taken from any published
clinical or research instrument, and they are not a version of one: we wrote
them ourselves, separately in each of the three languages Tides now supports,
and we make no
claim that they measure anything. **There is no score.** We do not add your
answers up, we do not average them, we do not weigh them, and we do not
measure them against a threshold. There is no wellbeing level, no band, no
category and no trend line — not shown to you, and not worked out behind the
scenes either.

**The one number, named rather than glossed over.** The drawing is told *how
many* of the six you answered rather than passed. It is never told which
options you chose. That number is a count of how much you did, not a measure
of how you are — answer all six, in any way at all, and it is the same
number. It is never shown to you, never written into a reading, and never
leaves your account.

Nothing you answer here changes what Tides offers you. No answer, and no
combination of answers, will ever cause Tides to show you a helpline card,
send you a message, or contact anyone. The support check described in
**Section 6.4-bis** reads the sentences you write, and only those.

**Where stored.** On our Railway server in the United States (`us-west2`, California), on your account,
alongside a note of which version of the questions you were shown and which
version of the permission wording you agreed to, and when. **They are never
sent to OpenAI, or to any other AI provider, on any path** — not with your
daily reading, not with the weekly one, not with the Tides+ memory digest
described in **Section 6.4**, and not with anything else. They are shared
with nobody. They are not read by *What Tides notices* (**Section
3.7-ter**). They are not in a widget and not on the share card. The page
described in **Section 3.15** counts how many sets of answers were kept
across all of Tides in a period; it never reads an answer, and a number
that would describe between one and four people is not shown. They are
included in your data export (**Section 8**), because they are yours.

**How the offer behaves.** It appears on the **You** page only, and only once
there is a drawing for it to sharpen. Three things stop it, and they stop it
for different lengths of time. *Opening* the questions stops the offer being
made again **on that phone** for a while, whatever you then do inside; that
one is held on the phone itself and goes when you uninstall Tides. *Answering*
them stops it **everywhere** until what you told us is no longer recent, after
which it can appear again — which is deliberate rather than a way of asking
twice, because your answers described how you had been over a particular
stretch of your life, and a stretch of life passes. *Saying no* stops it
**everywhere, and for good**: that is what the record described above is for,
and it is the one that survives a new phone and a reinstall. You are never
required to answer, nothing counts down, and nothing is taken away from the
drawing if you never do.
There is no reminder, no notification, no badge and no counter — the four
notifications named in **Section 4** remain the only four Tides can send.
And where your account already carries a birth date that would put you under
16, we do not make the offer at all. **That is a check against a date you
chose to give us, not an age check**: it
cannot reach anyone who never gave us one, and we do not verify anybody's age
(**Section 10**).

**How long.** For as long as your account exists, or until you answer the
questions again — one set is held at a time and it is always the most recent
one, so answering again destroys the set before it. They have no control of
their own inside the app: **deleting your account deletes them**, along with
everything else Tides holds for you — out of the live database immediately (**Section 5**). You can also ask us to
delete them on their own, at any time and without giving a reason, by writing
to `hello@example.com` (**Section 8**); we delete them rather than hide
them, and we tell you when it is done. When they are gone, the drawing simply
goes back to being made from your check-ins alone, and we do not tell you what
changed.

### 3.2-ter Your dreams (optional)

**This section applies only if you turn on the dream journal.** It is off
unless you switch it on yourself: in **Settings**, under **Your data** →
**Dreams** (called **Dream journal** before version 1.14), or by tapping **Keep
dreams** on the short introduction the Journal shows once on your phone, after
your third entry. While it is off, the app offers no way to write a dream; dreams
you kept earlier stay (see *How long*). If your version of Tides does not show
that switch, none of this section applies to you.

**In this document, a dream is not an entry.** Where this policy speaks of
your *entries* or your *check-ins*, it means the moments described in
**Section 3.2**, and nothing it says about entries applies to a dream unless
this section says so. We set this out because almost everything that happens
to an entry — the daily reading, the safety check, the memory record, the
patterns — does not happen to a dream.

**What.** For each dream you keep, we store:

- the dream itself, in your own words — up to 5,000 characters (it was 500 until version 1.14; app versions released before that still cut a dream at 500, and our server keeps a longer dream you already saved when such a version sends its shortened copy);
- one mood word you choose for it on the dial, from the same fixed list as a
  check-in, and its position on the dial. **There is no intensity**;
- the day you brought it to Tides, the moment you saved it, and when it was
  last changed.

At most one dream a day. A dream carries **no place, no weather and no sky**:
none is looked up for it and none is stored with it.

We also store, on your account, whether the dream journal is switched on, so
that your choice follows you to another phone.

**Why.** So that you can keep a dream next to your days, in your **Journal**
between the two days it falls between, and find it again there. That is the only
thing it is for. The one other thing that
touches your dreams, and whether the dream journal is on, is the count
across all of Tides described below.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*. Keeping
what you write in the dream journal, and showing it back to you, is what the
dream journal is. The same basis covers the record of whether the switch is on.

**What does not happen to a dream.** Each item on this list is a decision
about how Tides is built:

- **It is never sent to OpenAI or to any other AI provider.** Not for a
  reading, not for the weekly letter, not as part of what goes beside your
  daily reading, and not to produce the memory record in **Section 3.7-bis**.
  This holds whether **AI readings** is on or off.
- **It is not checked for anything.** The safety check in **Section 6.4-bis**
  does not read it, so nothing you write in a dream will bring up the support
  card. If something you are carrying worries you, please do not rely on Tides
  to notice it; see the Terms of Use, **Section 2**.
- **Nothing is derived from it.** No reading, no memory record, no safety
  flag, no score. A dream's mood word is not counted in the drawing on your
  **You** page, in the patterns on **Echoes**, in *What Tides notices*
  (**Section 3.7-ter**), in your weekly letter, or in the facts set
  beside your daily reading.
- **It does not come back to you on its own.** A dream is never resurfaced as
  an anniversary, a sky-echo or a returning thread, and it never appears on a
  share card or a home-screen widget. It is shown where you put it: in the
  Journal between its two days, behind the door to the night before on a day's
  page, and on its own page. Those are your journal showing you your own dream,
  not Tides bringing it back.
- **Where the text goes.** Apart from an export you choose (**Section 8**), the words of a dream go only to our server and Railway, which hosts its database (**Section 6.2**). They are not sent to OpenAI, Sentry or Apple Health and are not written into server logs. A request to change an existing dream includes its opaque ID in the URL; that URL can appear in a Sentry HTTP breadcrumb or server request log, without the dream text. See Section 3.10.
- **Nobody at Tides reads it.** There is no admin screen, report or query
  that displays a dream. The page described in **Section 3.15** counts how
  many dreams were saved in each week across all of Tides, and how many
  accounts have the dream journal on. To do that it reads the day each dream
  was saved and whose it is, and whose is used only to count how many
  people a number covers. It never reads the words or the mood word. A
  week's count that would describe between one and four people is not
  shown.

**Special-category data (Article 9 GDPR).** A dream can hold anything: the
body, illness, death, sex, faith. What you write about one can reveal
something about your health, your sex life or sexual orientation, or your
religious or philosophical beliefs. Where it does, it is Article 9 data, just as the words of an entry can be (**Section 3.2**). That holds whatever we intend and
whether or not we look at the text: the Court of Justice reads it that way in
**C-184/20 *OT*** and **C-21/23 *Lindenapotheke***, and we do not pretend
otherwise. What we can tell you is what we do with it, and that is less than
we do with the words of an entry. We store it and show it back to you, and the
weekly count above reads the day it was saved; nothing more. No inference is
drawn from it, and it is given to nobody who could draw one.

**Special-category basis.** Turning on the dream journal is a choice to use that feature; we do not describe that switch as explicit consent under Article 9(2)(a) GDPR. Until version 1.12 this paragraph said we had not settled which Article 9(2) condition applies when a dream or an entry contains special-category data, and that the Brazilian Article 11 condition likewise remained unresolved. Since version 1.12 your dreams are part of the journal that your acceptance of the Terms of Use and this policy covers, and the condition we rely on is the explicit consent you give then: **Article 9(2)(a) GDPR**, and, for readers in Brazil, **Article 11, I LGPD** (**Section 2-bis**). The Article 6 contract basis above is unchanged. Turning the feature off leaves dreams already saved in your account, as described below.

**Where stored.** Postgres database on Railway in the United States (`us-west2`, California), in the `DreamEntry` table. The switch is a field on your account.
**Copies can also rest on your phone**, encrypted under a key kept in your
phone's own secure storage (**Section 9**). The app keeps the dreams it has
already loaded, so that your Journal opens without waiting for the network.
A dream you save while offline stays on your phone until it can be sent to
us, and then leaves that queue. Apart from the case described in **Section 3.2**, where the unsaved words of a dream that conflicts with one already saved are kept on the phone, a dream has no unsaved draft: if you close the dream page without saving, nothing is kept. Every copy on your phone is
erased when you sign out or delete your account from the app, and
uninstalling Tides removes them.

**How long.** Until you delete your account. **Turning the dream journal off
deletes nothing.** The dreams you already kept stay on your Journal and in
your export, and the app stops offering you the choice.
If you change a dream on the day you wrote it, the new text replaces the old.
The app does not offer deletion of a single dream. **Delete account** removes all of them, from the live database immediately. You can also ask us at `hello@example.com` to delete any dream, or
all of them, at any time and without closing your account (**Section 8**).

**In your export.** Your export file (**Section 8**) contains every dream we
hold for you, and whether the dream journal is switched on.

### 3.2-quater Apple Health (optional, on iPhone)

**This section applies only to the Tides app for iPhone, on iOS 18 or later,
and only if you turn it on.** In the iPhone app, **Settings → Your data →
Apple Health** is off unless you switch it on yourself. When you do, iOS asks
you, on its own screen, whether to let Tides add *State of Mind* data to the
Health app on your phone. Tides adds nothing unless you allow it there too, and
if you do not, the switch goes back to off. The Android app has no such switch,
and Tides adds nothing to Health Connect or to any other health app on Android.

**What Tides adds.** For each check-in you save on that iPhone while the switch
is on, Tides adds one entry to Apple Health, of the kind Apple calls a
*daily mood*, dated to the moment of your check-in. It holds three things:

- **How pleasant or unpleasant the day felt**, as a number on Apple's scale
  from −1 to +1. Tides works it out from the mood word you chose and how
  strongly you felt it, using a fixed table. Only seven values are ever
  written: 0, ±0.29, ±0.57 and ±0.86. Tides never writes either end of the
  scale. Health shows the number as one of its seven bands, from *Very
  Unpleasant* to *Very Pleasant*.
- **For three of the five mood words, one of Apple's words for a feeling**:
  *Happy* for *bright*, *Content* for *at ease*, and *Sad* for *sad*. *Okay*
  and *restless* are added with no word at all. None of Apple's words is true
  to them in all three of the languages Tides is written in, and we would
  rather add nothing than add a feeling you did not choose.
- **A technical label**: the identifier of your entry in our database, and a
  version number. These exist so that changing an entry replaces its Health
  entry instead of adding a second one. The identifier is a random string that
  means nothing outside our database.

That is all of it.

**What Tides never adds.** What you write, and your dreams (**Section
3.2-ter**), are never added. Neither is anything Tides works out from your
entries: no reading, no memory record (**Section 3.7-bis**), no safety flag
(**Section 6.4-bis**), no weather, light, moon or place, and none of what Apple
calls *associations*. Nothing is added for a check-in you saved before you
turned the switch on, in the Android app, or while the switch was off. There is
no catching up on past days.

**Tides reads no Apple Health records.** It asks iOS for permission to *add* State of Mind data and checks that permission status locally. It cannot read any State of Mind entry, including ones it added, or any other health record. No Health sample travels back to Tides or our server. If a write fails, a technical error message and the operation name may be sent to Sentry (Section 3.10), without your written entry or Health sample.

**Where it goes, and who decides what happens to it afterwards.** The entry is
written into the Health app on your phone, by the Tides app on your phone. It
does not pass through our server. Our server receives no copy or success report; the app only checks the local permission and write result. Once it is in Health it is part of your own health
records, and you decide what happens to it. You can see it, change it or delete
it in the Health app. Any other app you have allowed to read State of Mind in
Health can read it, but that permission is yours to give, in Health, not ours.
Whether your Health data is also kept in iCloud is your setting with Apple,
under Apple's terms. Tides itself stores nothing in iCloud.

**When you turn it off, or leave.** Turning the switch off stops Tides adding
anything from then on. So does withdrawing Tides' permission in the iPhone's
Settings or in the Health app. Neither removes what is already there. **Tides
does not delete entries from Apple Health**: not when you turn the switch off,
not when you withdraw permission, and not when you delete your Tides account. Uninstalling Tides does not remove them either. They
stay in Health until you delete them there. If you change a check-in while the
switch is on, its Health entry is replaced with the new mood. If the switch is
off when you change it, the Health entry keeps the earlier mood.

**Lawful basis.** For this optional writing to Apple Health, we rely on Article
6(1)(a) GDPR — *consent* — and seek **Article 9(2)(a) GDPR explicit consent**.
We treat what Tides adds as data concerning
health. Written into a health record as a measure of how you felt, it is health
data, whatever word it started as. You give that consent with two acts: turning
the switch on, and then allowing it on iOS's own permission screen. You
withdraw it with one act, turning the switch off (or withdrawing the
permission in iOS). That is as easy as giving it was, and it takes effect for
every check-in afterwards. Withdrawing does not make anything already added
unlawful, and, as set out above, it does not delete it. **For readers in
Brazil:** we seek *consentimento específico e destacado* under **Article 11,
I LGPD** through those same two acts. Whether this two-step flow satisfies the
separate Article 9 and LGPD Article 11 conditions remains under internal review;
we do not present that legal question as settled.

**What we will never do with it.** Tides adds your mood to Apple Health so that
you can see it beside the rest of your health data. That is the only reason.
We will not use anything Tides adds to Apple Health, or anything about your use
of it, for advertising, marketing or data mining. We will not sell it, and we
will not give it to anyone. Tides does not ask to read Apple Health. If that
ever changed, this section and **Section 12** would change first, with the
in-app notice.

**Where stored, and for how long.** Not by us. It rests in the Health app on
your phone, and wherever you have chosen to keep your Health data, for as long
as you keep it there. The check-in it came from is stored and kept exactly as
**Section 3.2** describes. Whether the switch is on is kept on your phone only.

### 3.2-quinquies Speaking an entry instead of typing it (optional)

**In plain words.** When you write a check-in you can speak instead of typing. Your phone records what you say, our server passes the recording to OpenAI to be written out, and the words come back into the entry box. You read them and change them if you like. The words become a saved journal entry only when you save. Unsaved words may be kept on your phone as described in **Section 3.2**; our server also temporarily caches the returned text as described below. Nothing is recorded unless you start it. **The recording always leaves your phone:** there is no way of speaking an entry in Tides that keeps the audio on the phone, and Tides does not use Apple's or Google's speech recognition on the phone.

**How it is written out.** Speak is offered only while AI readings are on and the feature has been switched on for your account (it reaches accounts in stages). It works like this:

- Your phone records an audio file (m4a) of up to five minutes, and sends it over an encrypted connection to our server, which sends it to OpenAI's speech-to-text service in the United States (**Section 6.4**). The only other thing sent is the language you use, as a hint. We do not send your name, email address, account identifier, coordinates or birth details. The model is, today, OpenAI's `gpt-transcribe`.
- **Tides does not store or log the recording on its servers.** Our server holds it in memory only while it is written out, and if the handling needs a temporary file, that file is deleted at once.
- Our server caches returned words in memory, with a request key, for up to ten minutes from the start of the request. A repeated request can reuse them while that cache entry remains available; otherwise the recording may be sent to OpenAI again, and it is counted again against the daily limit. They are then removed. The words are never written to our database by this step.
- The app tries to delete the recording after success, cancellation, leaving the screen or a final failure. After a retryable failure it keeps it for one further attempt. If deletion fails or the app closes before cleanup, the file may remain in the app's private storage until removed.
- **OpenAI is the processor already described in Section 6.4, under the same API terms.** OpenAI's published retention table lists no abuse-monitoring or application-state retention for the transcription endpoint we use. API content is not used for model training. We rely on that published table; if it changes, we will update this policy and notify you before the change takes effect. The 30-day statement in Section 6.4 applies to the text calls, not to this one.
- The recording is not run through our safety check for signs of self-harm, because that check reads text. The words are screened, and used for a reading, only after you save the entry, through the same steps as any entry you type (**Sections 3.7 and 6.4-bis**). Nothing is sent to be read as an entry before you save.
- Speak is off while AI readings are off: with AI readings off, the Speak control is not offered and nothing is recorded.

**What we do not do.** We do not use the recording to identify you, to analyse your voice, or for anything except writing out the words. We do not make a voiceprint or any other biometric template. We do not use it for advertising and we do not train AI models on it (**Section 4**). Tides does not record which words of an entry were spoken and which were typed. Speaking is offered when you write the words of a check-in; it is not offered for dreams (**Section 3.2-ter**).

**Permissions.** The first time you press Speak, your phone asks for permission to use the microphone. On Android the permission is `RECORD_AUDIO`. Tides does not ask for the iPhone speech-recognition permission. The microphone is used only while you are recording, which you start and stop yourself, and for no longer than five minutes. If you refuse, Speak does not work and writing is unaffected, and you can change your mind in your phone's settings.

**A daily limit, and what it keeps.** To limit cost and abuse, Speak writes out at most **15 minutes of speech a day** for an account. The limit is counted on the length our server measures from the recording before sending it (the longer of the length your phone declares and the length read from the file), and is corrected afterwards from the length OpenAI reports. It is a limit on counted time, not a guarantee about the real length of every recording. To apply it, our server keeps, for each account and each day (counted in UTC), **a number of seconds**, the time the row last changed, and, while a recording is being written out, the time our server accepted that request (one clock reading taken when the request is admitted). It clears that time when the accounting for that recording finishes; if it is not cleared, it stays until the row is deleted, and is ignored after ten minutes in any case. There is no audio and no words in it. Separately, for each recording our server accepts to send to OpenAI, including one that then never reaches OpenAI, it keeps a short record **without your account identifier**: the day, the seconds reserved for it, the time it was accepted (the same clock reading as above) and, once our server has finished the accounting for it, the time it did so. That last time stays empty if the accounting never finishes, for example because the server stops mid-call. The record is used only to limit how many recordings are written out at once across Tides and to count each one once. The accepted time is also on your account's row, and that row records when it last changed, which happens when the accounting finishes, so the record can be matched to your account by comparing those times; we treat it as personal data, and we do not use it to look up anyone's recordings. Rows of both kinds from earlier days are deleted as the next request comes in and in a sweep every six hours, so each is gone within two days of its date. The row for your account is deleted with your account if that comes first. **The record without an identifier is not deleted with your account**; it goes by the two-day rule. Neither holds any of your words or any audio. **Neither is part of your export**, because each holds only seconds and times, not anything you wrote or recorded, and both are gone within two days; you can ask us about either by email in that time (**Section 8**). Separately, the page described in **Section 3.15** records, for each day and without any account identifier, the number of calls, the number that failed, the minutes written out and what they cost.

**Lawful basis.** Writing out what you say is the function you ask for when you press Speak, so for the account and the entry it is **Article 6(1)(b) GDPR, performance of a contract**. What you say can be about your health, and we treat it as we treat the journal: **Article 9(2)(a), your explicit consent**, given when you accept the Terms of Use and this policy (**Section 2-bis**). **For readers in Brazil**, **Article 11, I LGPD** applies on the same basis. You withdraw as you do for the journal. Speaking is optional: you can write instead at any time, or switch off AI readings to stop recordings being sent.

**How to avoid it.** Write instead of speaking; or switch off AI readings in **Settings → Your data → AI readings**, after which no recording is sent to OpenAI; or refuse the microphone permission.

**Where stored, and for how long.** The recording is not stored by Tides on its servers; see above for what your phone does and for OpenAI's published retention. The words are a saved journal entry only if you save, and then exactly as **Section 3.2** says; before that, see the paragraph on unsaved words above. The daily count is kept as above.


### 3.3 Birth data (optional)
**Android only.** The iPhone app does not ask for birth data or use stored birth data to create new chart readings.


**What.** Your birth date, your birth time (in HH:MM format, 24-hour), and
the latitude/longitude/label of your place of birth.

**Why.** Tides uses your birth data to compute a natal chart and to
generate astrology-flavoured insights about how the current sky relates
to your chart. Birth data is *optional*, and it is optional in two
separate ways.

The natal reading shown in the app may describe the Sun, Moon and rising
sign, the personal planets (Mercury, Venus and Mars), the social planets
(Jupiter and Saturn), and — when the birth time and place make the houses
reliable — the modern astrological ruler of the rising sign. These are
different readings of the same derived natal chart. They do not add a new
category of personal data, a new recipient, a new retention period or a new
purpose for the birth data.

**First, Tides only reads it if you say yes.** Onboarding no longer asks for
birth details. In **Settings** you can enter and save them while astrology
remains off, including while you complete the details needed to switch it on.
Astrology becomes effective only after you switch it on with complete, valid
birth details. Saving complete, valid birth details computes and stores your natal chart even while Astrology is off; the switch controls whether the astrology layer is active, and nothing astrological is shown or read until it is on. Nothing
about the rest of the app is gated on this choice — your mood check-ins, the words you write, your daily reading, and the weather and moon kept with each entry
all work exactly the same either way. Until version 1.14 this paragraph said that onboarding asked
*"Would you like the sky read for you?"*, with the answers **"Read my sky"**
and **"Skip astrology for now,"** and then showed the birth-date, birth-time
and birth-place screens, followed by a screen for your current location.
Onboarding has none of those screens any more; the details and the choice are
in Settings.

**A second way to the same Settings screens, on Android.** A card in Echoes also leads to them. It is shown at most once on a phone, to an account that has been in use for a while and has astrology off, and it has two buttons: one opens the Settings screens, the other dismisses it. It collects nothing and switches nothing on; the birth details and the switch are entered and turned on in Settings, as above. The app remembers on the phone, in secure storage, that the card was shown and that you opened or dismissed it, and does not show it again. The iPhone app has no such card.

**If you say yes, the layer needs three things before it can read anything: a
birth date, a birth time, and a birth place we can place on a map.** With any
of the three missing, the layer is off in practice even with the switch on —
we keep what you gave us, unread, and nothing astrological is computed or
shown. This is narrower than earlier versions of this policy described: until
version 1.9 this paragraph said Tides would *"compute what it can from what
you gave it"*, which was true when it was written and stopped being true on
**10 September 2026**, when the partial-chart readings were retired. Filling
in the missing field turns the layer on; nothing has to be re-entered.

**So there are three different things a person can do here, and only one of
them is a withdrawal.** A **switch** turned off hides the astrological
surfaces and leaves the data where it is. A **required field emptied** —
clearing the birth time, say — neither hides a surface by itself nor
withdraws anything, but it does stop the processing, because the layer cannot
read an incomplete chart. **Removing your birth details**, described next, is
the withdrawal: it deletes the data and turns the switch off in the same
action. We set the three out separately because they are easy to mistake for
each other and they do not have the same effect.

**Second, you can turn the whole layer off later without deleting
anything.** **Settings → Birth data** carries an **Astrology** switch,
whether or not you have given us birth data. Turning it off hides every
astrology-flavoured surface in the app — the sky page that Echoes opens onto, with
its chart rows and the weekly horoscope, and the natal story on your page — from the
moment you turn it off. **Turning this switch off does not delete your
birth date, time, place, or the chart computed from them.** All of it
stays in our database, unread by the app, until you turn the switch back
on (nothing has to be re-entered) or remove the data yourself, described
next. A switch that hides a surface is not the same act as withdrawing the
consent that let us collect the data behind it, and we do not describe it
as one.

**Lawful basis.** Article 6(1)(a) GDPR — *consent*. You give this
consent by entering your birth details in Settings and turning the
**Astrology** switch on there. On Android the card in Echoes only leads to those
screens; the consent is the switch. Entering and saving them while the switch is
off is your own deliberate act, and saving complete, valid details computes and
stores your natal chart even while the switch is off; the switch controls
whether the astrology layer is active. Until version 1.14 the
onboarding screen described above was a second way of giving it; that screen
no longer exists. **Withdrawing that consent is a separate,
deliberate action, and here is exactly what it does.**

**Settings → Birth data → Remove birth details** is a press-and-hold
control — held down on purpose, so it cannot be triggered by a stray tap —
and completing the hold does four things, all in the same request: it
clears your birth date, your birth time, your birth place, and its
coordinates from our database; it deletes the natal chart computed from
them; it deletes the natal-story text on your page, because that text was
written against a chart that no longer exists; and it turns the
**Astrology** switch off, so the app stops trying to read a chart that is
gone. This runs the moment you complete the hold — the values are removed
from the live database immediately, on the same terms as the rest of **Section 5**. **It cannot be undone.** Typing the same
date, time, and place back in afterwards creates a new record and computes
a new chart from it; it does not restore what was cleared, and no version
of the deleted natal-story text is kept anywhere for you to return to.

**What removing your birth details does not touch.** Removal also clears cached general daily sky texts that are not linked to an entry. They are generated again when the app requests them. Everything else in your account stays as it is. Your entries are unaffected. Any weekly horoscope already generated and saved to your
account before you removed your birth data (**Section 3.7**) is not
deleted or rewritten by this action — it was generated from your chart as
it existed at the time, it stays in your Journal and Echoes history, and
it is included if you export your data, until you delete it yourself or
delete your account. The sky context stored on each of your past entries
(**Section 3.6**) — the Sun, Moon, and planetary positions at the moment
you wrote them — is not derived from your birth data at all, and removing
your birth details does not touch it.

**How the place is found, and what that sends outward.** There are two ways to
give Tides your birth place, and each one sends something out of the app. If
you **type** it, the text you type is sent — each time you pause, once you have
typed at least two characters — to **Open-Meteo's place-name search**
(**Section 6.5**), together with your interface language, so that the app can
offer you matching places to choose from. That text is a search for the town
you were born in, which is birth data in its own right, and we would rather
name it than let it hide inside the phrase "we look up the place." If instead
you tap **Use my location**, your phone's operating system converts
your current coordinate into a place name by sending that coordinate to Apple
or to Google, exactly as **Section 3.4** describes.

**Where stored.** Postgres database on Railway, in the `User` table. The
derived natal chart, when one exists, is stored alongside, as a JSON blob,
so that it does not need to be recomputed on every refresh.

**How long.** Until you remove it as described above, or until you delete
your account. Turning the **Astrology** switch off does not shorten this —
see above.

**Note on astrology.** Tides treats astrology as a reflective lens, not a
predictive system or a substitute for professional advice. See the
**Terms of Use**, Section 4, for the full astrology disclaimer. We do
not use your birth data for any purpose beyond computing your natal chart
and the insights you see in the app.

### 3.4 Current location (for weather)

**What.** Tides can read your current latitude and longitude while the app is open. You can instead type a place, and you can change or clear the saved place in Settings. We never request background location.

**Why and basis.** We use the place for local weather, daylight, moon context, and the place and light associated with a check-in. The Article 6(1)(b) GDPR basis is performance of the journal service you requested. The separate collective-sky count below uses Article 6(1)(f), with the objection route described there.

**Precision and recipients.** Android and iPhone can both request a precise foreground location. The operating system lets you refuse or choose approximate location; you can type a place instead. A precise fix may be used on the phone to find the correct city. The phone's geocoder sends that fix to Apple on iPhone or to the location service supplied by the Android device (Google on phones using Google Play Services). That request is made by the operating system, not our server. It does not include your name, account, mood, entry text or birth data. Apple or Google may receive the phone's network address under their own terms. You can avoid this lookup by denying location permission and typing a place.

**Coordinates sent to Tides.** The app rounds each coordinate it sends to our server to a fixed grid of 0.03 degrees, a square a few kilometres across. Our server also rounds incoming coordinates to that grid. The saved account location, weather lookup point and new entry place point use it. The precise fix is used in memory on the phone for the place-name lookup; Tides does not store that unrounded fix. Coordinates stored before the rounding change may remain more exact until the production data migration has completed. The App Store privacy label therefore continues to disclose both Precise and Coarse Location.

**Place kept with an entry.** When you save a check-in with a location fix no more than 30 minutes old, the entry may keep the city label, the rounded grid point, and a light category calculated from the time and point. If the name arrives just after saving, it may be added then. If there is no fresh fix, the entry keeps none of these; it is not filled from your account's saved place. Earlier entries are not filled retrospectively. Over time, these saved entry places form an approximate history of where you wrote. The city label is kept with the entry, and all of it is in your export as `placeLabel`, `placeLat`, `placeLng` and `lightBucket`. Versions of the app released before version 1.15 of this policy also show the city on that day's page in the Journal; later versions do not show it. When an entry is sent to the app, our server also works out from its saved place and time the local hour at which it was written, only so the app can choose the entry's decorative image; that hour is not stored, not in your export and not sent to anyone. It is not sent to OpenAI or used for advertising. The app has no individual place-removal control; you can ask `hello@example.com` to clear it from one or all entries, or delete your account.

**Where and how long.** The saved account place is in Railway's US West Postgres `User` table until changed, cleared or account deletion. An entry place is in its `MoodEntry` row for as long as the entry, unless you ask us to clear it. The app also keeps a short local list of recent place names, cleared when you sign out or uninstall. Local entry caches are described in Section 3.2.

**A second thing that coordinate is used for: counting where Tides' users
are.** Once every half hour, and only when the app asks for it, our server
works out one sentence about the sky over Tides as a whole — something like
*"most of Tides is under a clear sky."* Your saved location is one of the
locations counted to produce it. This is new in version 1.5, and it is the
first thing in Tides built from more than one person's data, so we describe
the whole mechanism rather than summarise it.

**Who sees it, and which versions.** Versions of the app released before version 1.14 of this policy show that sentence in Echoes. Later versions show it nowhere and no longer ask for it: the sky page is now the astrology page, and the moon, light, warmth and room cards that carried it are gone. Our server still answers the earlier versions, and works the sentence out when an app asks for it; it does not know, and does not record, whether that app then shows it. The count of located accounts that the sentence is built from includes every account with a saved place, whichever version it uses. How the calculation works, its floors and your route to object are the same for every version, and are described below.

**How it is built.** Every account that has a saved location is placed in a
grid square half a degree on a side — roughly 55 kilometres, a city rather
than a street. We count how many accounts fall in each square, take the
**forty** squares holding the most accounts, and ask Open-Meteo what the
weather is at **the centre point of each of those squares**. That centre
point is a fixed position on a grid: it is not your coordinate, and it is
nobody's. Each square's weather then counts for as many accounts as the
square holds, and the heaviest condition across all of them becomes the
sentence. What comes out is one condition word — clear, cloud, rain, mist,
snow, or *scattered* when nothing dominates — one quantifier, *most* or
*about half*, and the time it was worked out. That is the entire result, and
it is the same for every reader.

**What it never contains.** No name. No city. No country. No coordinate. No
count of people, no percentage, no map, no comparison with yesterday, and
nothing about you in particular — the sentence never says *your*, and it
reads the same whether you are inside the counted squares or outside them.
Nothing you wrote is involved. It reads your saved place and nothing else:
not your entries, not your mood, not what you write, not your birth data,
not your insights, and not whether you have ever checked in at all. It
cannot tell anyone that you use Tides, because it names nobody.

**When we say nothing instead.** The sentence is withheld entirely — the app
simply shows something else in its place, and you see no gap — unless all of
these are true: at least **30** accounts have a saved location (accounts that
have objected, below, are not counted); those locations fall in at least
**three** different squares; and the squares we sampled hold at least **70%**
of all located accounts. The three-square floor is the one that matters most:
with everyone in one city, *"most of Tides is under a clear sky"* would mean
*"Barcelona is clear"* wearing a costume. Each floor is checked twice — once
before any weather lookup is made, and again on the squares that actually
answered — so that a failed lookup cannot let the sentence describe a smaller
room than the floors allow. If it falls short, we say nothing at all rather
than say something smaller in a confident voice.

**Lawful basis.** **Article 6(1)(f) GDPR — legitimate interests.** The
interest is ours and yours together: giving a person who opens a version of Tides that shows it a true,
unnamed sense that they are not the only one under the sky — the one thing a
private journal cannot otherwise offer. We weighed that interest against your
rights before building it, in a written legitimate interests assessment. Its
short form is that the input is one coarse coordinate you had already given us
for a purpose set out in this same section, that the output identifies nobody
and cannot be made to, and that no individual can be recovered from it. You
can ask us for that assessment by writing to `hello@example.com`, and we
will send it to you.

**Your right to object, and how to use it.** Because this rests on legitimate
interests, **Article 21(1) GDPR** gives you the right to object to it, and
there is a route. Write to `hello@example.com` and ask to be left out of
the room's sky. We mark your account, and from the next half-hourly
calculation onward you are not counted — not in any square, and not in the
total the 70% is measured against. **There is no switch for this in
Settings.** We would rather say that plainly than describe a control that does
not exist; an earlier version of this document did the latter about a
different control, and we are not repeating it. Being left out changes nothing
else: the weather under your own entries, the moon, your insights and
everything else carry on exactly as before.

**What the count adds to what we store — nothing, with one exception.** The
sentence itself is held in our server's working memory and is never written to
the database; it lasts at most thirty minutes and is then recomputed or
discarded. We keep no history of it, and no record of what the room's sky was
on any past day. The one exception is the marker recording that you objected:
it exists only if you asked for it, it sits on your account row, and it is
removed when you delete your account.

**Where stored and how long for this collective calculation.** Only the objection marker is stored on the account until you withdraw it or delete the account; the computed sentence lasts at most thirty minutes.

### 3.5 Weather snapshots

**What.** When you save a mood entry, the current weather at your
location — temperature, apparent temperature, cloud cover, precipitation,
humidity, pressure, wind, day/night, UV index, sunrise/sunset times — is
fetched from Open-Meteo and stored alongside the entry.

**Why.** The weather is stored with the entry so that the daily reading can be given the weather in words (**Section 6.4**) and so that Echoes can look for patterns in how the weather relates to how you feel. Versions of the app released before 1.14 also showed it in the Journal screen; the current version does not show it there. It is in your export.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*.

**Note on the coordinate used.** The weather lookup uses the rounded grid point described in Section 3.4, rather than an unrounded fix. The weather snapshot itself has weather values but no latitude, longitude or place name. A new entry can separately keep the approximate place and light described in Section 3.4.

**Where stored.** Postgres database on Railway, in the `WeatherSnapshot`
table.

**How long.** Together with the entry it belongs to.

### 3.6 Sky context (transits, moon phase)

**What.** At the moment of each entry, Tides captures the position of the
Sun, Moon, Mercury, Venus, Mars, Jupiter, and Saturn (sign + degree),
plus the moon phase and illumination. When you have provided birth data,
the natal chart is also stored on your account.

**Why.** Same as above — context stored with each entry, for the daily reading, for the patterns on Echoes and, if you switched the astrology layer on, for the astrology readings. Versions released before 1.14 also showed it in the Journal screen.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*.

**Where stored.** Postgres database on Railway, in the `MoodEntry` and
`InsightItem` tables.

**How long.** Together with the entry it belongs to.

### 3.6-bis The weekly sky illustration

**Android only, and only where the astrology layer is on.** The iPhone app neither requests nor shows it.

**In plain language.** Once a week Tides has an AI model paint one night-sky illustration from that week's sky. It is the same for everyone, and nothing about you goes into it. On Android, with the astrology layer on, the app downloads it from our server and shows it on the weekly horoscope card in Echoes, on the horoscope page and on the sky row. Everywhere else, and whenever the weekly illustration is missing or has not finished loading, the app shows one of four fixed illustrations that ship inside it. The share card (**Section 3.13**) always uses the fixed ones.

**What goes to OpenAI.** Once a week, our server sends OpenAI's image service a written description made only from the week's date and the sky of that week: the sign the Sun is in, whether the week holds a new moon, a full moon or an eclipse, one strong aspect between planets and a Mercury turning point, where there is one. Two of our own fixed illustrations go with it as style references. No account, name, email address, entry, mood, chart, coordinate or birth detail is part of it, and the request is the same whoever you are. A second call sends the finished picture, and nothing else, to an OpenAI model that can see images, to check it for things we do not want in it (text, people, a moon, a sun) before it is stored; a picture that fails the check is not used. The OpenAI image model used may change under the same API terms, with the data, purpose and safeguards described here. Because no personal data goes into these two calls, neither the **AI readings** switch nor the **Astrology** switch decides whether the illustration is made; the **Astrology** switch decides whether your phone shows it.

**What our server keeps.** The picture (about 200 KB), the description sent, and the sky positions it was built from, stored against the week's date and not against any account. They are not deleted when you delete your account, because they are not about you.

**What the download sends to us.** The app asks for the picture at a web address that ends with the date of the week's Monday. Like every request the app makes, it reaches our server (**Section 6.2**) with your phone's network address, and the app attaches the access token of your signed-in session. Once the illustration is switched on for every account, our server does not read that token for this request; our request log records the method, the address requested, the network address and port of the phone, and no account identifier. While it is switched on only for testing, our server reads the token to see whether the request comes from an administrator, and answers everyone else as if there were no picture. Your phone may keep a copy in its image cache, which it clears as it needs space and when you uninstall Tides.

**Lawful basis.** Making the illustration involves no personal data, so Article 6 GDPR does not come into it. Sending it to your phone, with the network address and token any request carries, rests on **Article 6(1)(b) GDPR — performance of a contract**: it is part of the astrology layer you switched on. The line the request leaves in our server's request log rests on **Article 6(1)(f)**, our interest in keeping the service secure and working; you can object (**Section 7**). For readers in Brazil: Article 7, V (contract) and Article 7, IX (legitimate interest) LGPD.

**Is it AI-generated, and is it labelled?** It is AI-generated, and this section is where we say so. The picture carries no caption in the app: it is an abstract illustration of the night sky, not a photograph, and it is not meant to show any real person, place or event.

**Where stored.** Postgres database on Railway, in the `WeeklySkyImage` table (**Section 6.2**).

**How long.** We have not set a time after which they are deleted; each is about 200 KB.

**Until it reaches your account.** The illustration is introduced with this version and switched on in stages with a server setting. Until it is switched on for every account, which may be some days after this version is published, you see only the fixed illustrations.

### 3.7 Generated insights

**What.** The title and body of each daily, weekly, and natal-story insight,
the context that produced it (a JSON blob containing your
mood/descriptor/entry text plus the sky context for that day — or, for the
natal story, your chart instead), the language it was written in, and
whether it came from the AI model or from the canned fallback list. For a
daily reading of something you wrote, that stored context also holds the
moment you wrote (the part of the day and, where available, the weekday,
local time and how long before or after sunrise or sunset) and, where there
were any, the comparison with an earlier entry with usable weather data
described in **Section 6.4** and the facts from your own earlier entries set
beside your reading (**Section 6.4**, *Beside your entry*): how many days
ago you last chose the same mood word, and whether that was also the same
part of the day or the same kind of weather; whether your last three entries
were felt more or less strongly than today's; and the short keyword for a
subject that has come up in this month's entries, with how many of them. It
is kept the same way when the model could not be reached and your reading
came from the canned fallback list instead. All of it is in your data
export. Until version 1.11.1 this paragraph did not name these, and
**Section 6.4** said the facts were not kept; **Section 12** says so.

**The weekly letter.** It is stored like the others, as a title and a body. Its context also holds the week's dates, how many entries and days it covered, the average intensity, and a yes/no marker (`astrologyLayer`) for whether it was written with the astrology layer on. iPhone shows a weekly letter only when that marker is no; **Section 6.4** says what is sent to write it. It is in your export.

**Readings written from version 1.14.** A reading written in the current form is stored as its parts: a title; normally one to three short paragraphs (up to five are accepted); where one applied, **one
sentence copied word for word from an earlier entry of yours**, with the day
it was written, the technical identifier of that entry and the sentence that
introduces it; a question, if there is one; and a yes/no marker for whether
the reading treated the day as a very hard one, in which case it carries no
earlier sentence and no question. The marker is used for nothing else, nobody
at Tides reads it and it is not written to our server logs; like everything
here it is treated as information about your health. The context stored with
the reading holds your mood word, intensity and entry text, a word for how
much you wrote (short, medium or long), up to six label names supplied to the model, the weather, the moon and the moment
you wrote, and, for each earlier passage offered to the model, the identifier
of the entry it came from and how many of its sentences were offered; the text
of those passages is not stored in it. A reading that comes from our fallback list, or that the model returns in the older title-and-body form, is stored as a title and a body, without those separate parts or the marker. All of it is in your data export. The comparison with your previous entry and the facts from earlier entries
described above belong to readings written before 1.14 and are not part of
these.

When you leave the entry text empty, the daily reading follows a different
path: we keep its time-of-day and reading-theme fields, its moment and its
sky wording, without the entry text, earlier-entry comparison or
beside-entry facts. That context is exported too, whether the reading came
from the model or the fallback list.

**Why.** Readings are saved so you can revisit them — a daily reading on the page of its day, the weekly letter and the patterns on Echoes — and so the same one does not regenerate when a screen reloads.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*.

**Where stored.** Postgres database on Railway, in the `InsightItem` table.

**How long.** A daily reading and its stored context are also deleted if you
ask us to delete the entry they belong to (**Section 8**); and then we also
remove the sentence that another day's reading quotes from that entry, where the reading links it to the entry; generated prose that reuses words of it without that link is not systematically rewritten.
Otherwise,
insights stay with the user account — **except the natal story**, which
exists only if you have birth data and is deleted the moment you remove it,
described in **Section 3.3**. Removing birth data does not delete daily or
weekly insights; the natal story is the one kind of insight that does not
outlive the chart it was written from.

### 3.7-bis The memory record we keep of each entry

**What.** When your daily reading is written, we also keep a short,
structured record of what that entry was about. It holds five things, a
marker of which version of the extraction wrote it, and a one-way fingerprint (an MD5 hash) of the entry text it was made from, which lets Tides tell whether you have edited the entry since, and nothing else. The marker and the fingerprint are present where they were set: an older record may have neither, and the one-off pass of version 1.14 does not set the fingerprint.

- **Keywords** — up to five short noun phrases naming what the entry was
  about. They are stored in English whatever language you wrote in, because
  they are compared as plain text against the keywords kept from your other
  entries, and a word in one language would match nothing.
- **A mood signal** — one value from a fixed list of fourteen ordinary
  phrases (*heavy-and-holding*, *tender-and-open*, *steady-and-quiet*, and
  eleven more). Nothing outside that list can be stored, and there is no
  clinical term anywhere in it.
- **Themes** — up to three values from a fixed list of twenty-two (*work*,
  *sleep*, *closeness*, *endings*, *uncertainty*, and so on). Again, nothing
  outside the list is storable.
- **An open thread** — only where the entry left something unfinished: a
  label of two to six words naming the thing, in the language you wrote in
  and, where you gave the words, in your words, together with one plain
  feeling word. This is the only one of the five that can carry your own
  phrasing, and it is the one the app can later show back to you, on the day page as an offer to keep it in view
  and in Echoes (**Section
  3.7-quater**). The labels of **Section 3.7-quater** carry your own words as
  well; they are kept beside this record, not in it.
- **Which reading style was active** when the record was written — the
  choice you make in **Settings → Reading**.

At most one record per entry. Where you saved an entry without writing
anything, the mood signal and the reading style are kept, and keywords, themes and the open thread stay empty: there
is nothing in a mood word and a number from which to read anything more, and
we would rather keep nothing than invent it. The record is produced by a
call to OpenAI of its own, made alongside the one that writes your daily
reading and not part of it. Until version 1.14 this sentence said it was produced by the same call that writes your daily reading; that is not what the code does, and **Section 12** says so. **Section 6.4** describes what each
call sends; this section describes what we keep of what comes back.

**Two things it is not.** It is not a copy of your entry: what you write
is not in it, and neither are your mood word, your intensity, your weather or
your sky context, all of which live on the entry itself (**Section 3.2**).
The keywords and the open-thread label are condensed words of yours, and the
labels kept beside the record (**Section 3.7-quater**) hold short fragments
of what you write word for word. And it is not a diagnosis, a score, a risk rating or a
judgement about you. Nothing in it gates a feature, changes a price, or
decides anything.

**Why.** So that your daily reading can hold some memory of your own earlier
entries instead of meeting you new every day, and so that something you left
unfinished can come back to you rather than be lost in the timeline.
Concretely, from version 1.14: when your reading is written, the keywords and
the open-thread labels of your records are compared with today's entry to
choose up to two earlier passages of your own to set beside it (**Section
6.4**, *Your daily reading*); on versions of the app released before 1.14, an open thread last written about between about
one week and two months ago is offered back to you in the Journal as a
short card carrying the label above, while from 1.14 the open threads of the last fourteen days (up to two) are listed in Echoes, you can let any go, and a thread you keep shows on Today; the open thread of an entry is what the
day page can offer to keep in view (**Section 3.7-quater**); and where you
remove a theme from a day, the removal edits that record's themes. Until
version 1.14 the reading was instead given one clause naming a subject that
your records showed coming up in three or more entries this month — by the
short English keyword the record holds for it, and only where that same word
appeared in what you wrote (**Section 6.4**, *Beside your entry*); readings
written then keep it. Until version 1.10 a longer digest built from the
records of your last thirty days — whether your week read heavier or lighter,
recurring subjects as English keywords, unfinished things in your words —
travelled to OpenAI with every daily reading. It no longer does. Since
version 1.12 there is a further use, and only if you switch it on: *What
Tides notices* reads the **themes** of the records from the 180 days before,
to see which subjects come up in your days and how they sit with how you
feel (**Section 3.7-ter**). It reads the themes and nothing else in the
record — never the keywords, the mood signal or the open thread. The record
is still written, because the choice of earlier passages, that card, the offer
to keep a thread and, where it is on, *What Tides notices* read from it; if
any of them stops being true this section changes, because the reasons for
keeping the record are the only reasons it is kept.

**Whose account this happens on, and what changed on 6 September 2026.**
Both of those are Tides+ depths. Until **6 September 2026** this record was
written only on an account that had Tides+ — a subscription, or the fourteen
free days every new account was then given at sign-up. **Since 6 September
2026 Tides+ is switched off and every account has its depth (Section
3.11-bis), so this record is now written on every account** where the **AI
readings** toggle is on. Nothing about what the record holds, or who
receives it, changed on that date. What changed is who it happens to. If you
would rather it did not happen to you, the **AI readings** toggle ends it
— see *How to stop it* below.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*. It is
the same basis as the reading it serves (**Section 3.7**): the record is not
a layer laid on top of that reading, it is the mechanism by which the
reading remembers, and the contract between us is Tides as you actually
receive it. We would rather name the place where that reasoning is weakest
than let you find it. For an account that had no Tides+ before 6 September
2026, the reason this processing began was a decision of ours about price,
and a commercial reason is not by itself a necessity. What stands against
that is that the output is shown to nobody but you, that no new recipient,
no new field and no new country came with it, and that you can end it in one
tap. This remains an unresolved question in our internal review, and we would rather say so than present a settled
answer we do not have.

**Special-category data (Article 9 GDPR).** We treat this record on the same
footing as the entry text it was drawn from (**Section 3.2**). Two of the
five fields are free text derived from your free text — the keywords and the
open-thread label — and the label records kept beside the record (**Section
3.7-quater**) carry names and word-for-word fragments, so whatever you wrote
about your health, your beliefs or your private life can reach them, in
condensed form or verbatim; and under the Court of
Justice's broad reading in **C-184/20 *OT*** and **C-21/23
*Lindenapotheke***, our intention and the accuracy of an inference are
irrelevant to whether what results is Article 9 data.

There is one honest difference from Section 3.2 that we would rather state
than let you find. What you write is something you chose to write; this
record is something *we* derive. Being the author of an inference does not
make it less protected — it makes the limits below ours to justify rather
than yours to accept. Those limits are facts about how the app is built, not
intentions:

- **Two of the five fields cannot be free text.** The mood signal and the
  themes come from closed lists fixed in the code — fourteen values and
  twenty-two. A value outside a list is discarded rather than stored, and
  neither list contains a diagnosis, a clinical term or a severity.
- **The extraction is told to record only what is in the entry** — never to
  infer your life, never to diagnose, never to guess at a cause. An
  instruction to a model is not a guarantee and we do not offer it as one.
- **An entry flagged by the safety check never produces a record at all.**
  As **Section 6.4-bis** describes, when the check notices possible signs of
  self-harm in an entry, no reading is generated for it — and no record is
  written either, on either of the two paths described in this section, and
  no label (**Section 3.7-quater**). The
  entries most likely to carry Article 9 health content are precisely the
  ones from which nothing is derived and nothing is kept.
- **Nobody at Tides reads these records.** There is no admin screen, report
  or query anywhere that displays them, or the label records, thread choices
  and replies of **Section 3.7-quater**. The only places they are ever
  rendered are your own app and your own export. The page described in
  **Section 3.15** counts how many records were written in each week across
  all of Tides. It reads the day each was written and whose it is, and whose
  is used only to count how many people a number covers. It never reads a
  keyword, the mood signal, a theme or an open thread, and a week's count
  that would describe between one and four people is not shown. The count
  is not a reason
  to keep any record; it counts what the reasons above already keep. A report
  that only Tiago runs from the command line counts, across all of Tides, how
  many replies, kept, resumed and dropped threads and labels exist. It counts
  rows, reads no content and lists no accounts for these.

**The Article 9 condition.** Until version 1.12 this paragraph said that the
consent question left open in **Section 6.4-bis** applied here too, that
neither the Android opt-out nor the iPhone choice settled it, and that since
6 September 2026 it stood for every account. Since version 1.12, the
condition we rely on for this record is your explicit consent under
**Article 9(2)(a) GDPR**, given when you accept the Terms of Use and this
policy, which name this record (**Section 2-bis**). AI readings are still
on by default with an opt-out control on Android; on iPhone you are still
asked before any journal view, and can continue without them. Turning **AI
readings** off withdraws the consent for what you write from then on: no
new record is written.

**One pass reaches further back, and it is narrower than it sounds.** Our
server queues a single slow pass over an account's existing entries at two
moments and no others: when an account subscribes to Tides+, and once at the
moment a brand-new account is created — where the pass finds nothing,
because nothing has been written yet. It writes records for up to **forty**
entries, from the previous **sixty days**. Those are the only two triggers of this pass.
Nobody has ever subscribed to Tides+, and while Tides+ is switched off
(**Section 3.11-bis**) nobody can, so **no account that already existed on 6
September 2026 has had this pass run over its archive, and while Tides+ is
switched off none can.** If your account was created before that date, your
older entries have not been read by this pass; apart from the one-off pass of
version 1.14 described next, only the entries you write from here on produce a
record, one at a time, as you write them. Two limits on
the pass are worth naming for the day one does run: entries with almost
nothing written in them are skipped, and **an entry written while AI
readings were switched off is never touched** — that entry never went to
OpenAI, this document promised you it never would, and a pass that ignored
the promise would break it backwards. The pass runs once, in the
background, and stops.

**A second pass, once, at version 1.14.** Shortly after version 1.14 is
published we run one pass, once, over the written entries of the previous
**ninety days** that already have a record, and only for an account that wrote an entry in the five days before the run. It sends each of them to OpenAI as
the record call does (**Section 6.4**), creates its labels (**Section
3.7-quater**) and may rewrite its record with the result. It stops when it has spent ten
US dollars, so it may reach fewer entries than that. Before it sends each entry
it checks that your account has AI readings on at that moment and that the
entry is not flagged by the safety check; an entry that fails either check is
skipped. A record does not show which setting was on when the entry was
written, so we do not claim that the pass reaches only entries written with AI
readings on. It does not run again. This is a separate, one-off rereading of those
entries to create labels and possibly rewrite their records; the
subscription-triggered pass described above remains separate. It runs on the day this version is published, before the update that
shows the notice in **Section 12** reaches most phones, so there is no window in
which to switch **AI readings** off ahead of it. What you can do afterwards is
ask us to delete what it made (**Section 3.7-quater**), or switch **AI
readings** off, which stops everything further.

**How to stop it, and how to remove what exists.** Four different things,
and they are not interchangeable:

- **To stop new records being written**: turn off **AI readings** in
  **Settings**, under **Your data**. When it is off nothing is sent to
  OpenAI, so no record, no label and no answer to a reply comes back to keep. This is the only switch that stops
  the record itself, and it takes effect immediately for new entries.
- **To stop past days returning**, while keeping your daily reading: turn off
  **Entries that return** in **Settings**, under **Your data**. In the current
  app this stops the anniversaries and the other past entries the Journal brings
  back; on versions released before 1.14 it also stops the open-thread card. It
  does not hide the open threads that Echoes lists for the last fourteen days or
  the offer to keep one on the day page, which you can let go one by one. The
  record is still written, because it is still feeding the reading — we would
  rather say that than let one switch look like two.
- **To stop *What Tides notices* reading the themes**, while keeping your
  reading and your threads: switch **What Tides notices** off in
  **Settings**, under **Your data** (**Section 3.7-ter**). Turning **AI
  readings** off is not the same thing: it stops new records being
  written, but while *What Tides notices* is on it still reads the themes of
  records already written in the last 180 days. Only its own switch stops
  that.
- **To have the records themselves deleted**: write to
  `hello@example.com` and ask. The app has no button for this, and we
  would rather say so than describe a control that does not exist. Deleting
  your account removes them without any request, and so does deleting the
  entry a record belongs to. The label records, thread choices and replies of
  **Section 3.7-quater** are removed the same way.

**Where stored.** Postgres database on Railway, in the `UserMemoryFact`
table, one row per entry; the label records, thread choices and replies are in
tables of their own (**Section 3.7-quater**). Alongside it we keep at most two small bookkeeping
rows per account (`MemoryBackfillRun`), recording that the pass described
above was queued for you, when it ran, how many entries it looked at and how
many records it wrote. Those rows hold no content of yours — no words, no
mood, no theme, only counters and timestamps — and they are deleted with
your account. They are **not** included in your export; if you want them,
ask us at `hello@example.com` and we will send them to you.

**How long.** For as long as the entry it was drawn from. The record is
bound to that entry rather than to any subscription: delete the entry and
the record goes with it, delete your account and all of them go, as does everything else in **Section 5**. If Tides+ is
switched back on and your account does not have it, nothing further is
written — but the records already written are **not** deleted, and they
would be read again if your account had Tides+ again. We say this because "the
Tides+ depth" reads easily as "it leaves when Tides+ leaves", and that is not
what happens. How to have them removed is above.

**It is in your export.** Your export file (**Section 8**) contains a
`memoryFacts` block listing every record we hold for you, with the entry
each one belongs to. If you exported your data before version 1.8, that
block was already there. What was missing was this section, explaining it.
From version 1.14 the export also holds the labels, thread choices and replies
(**Section 8**).

### 3.7-quater The day page: labels, a kept thread and replies

**In plain language.** From version 1.14, after you write, the page for that
day can show what the day seems to be about, in your own words: a few labels (a
theme such as *work*, a person, a place). Each is stored with the words you wrote
that it came from; the day page shows the labels, and Echoes shows the words
beside a theme. You can remove any label. Tides can also offer to keep one
unfinished thing in view for two weeks, and you can answer your reading, up to
twice. None of it is shown to anyone but you, and nobody at Tides reads any of
it. Labels and replies are made only while AI readings are on; switching them off stops new ones, and does not remove what exists.

**What.** Four kinds of record, all on your account:

- **Labels.** For an entry with writing, up to three themes, four people and
  three places. A label record holds: its kind (*theme*, *person* or *place*);
  for a theme, one value from the fixed list of twenty-two in **Section
  3.7-bis**; for a person or a place, the name or relation as you wrote it
  (*Marta*, *my sister*, *la oficina*), which we keep once on a list for your
  account so that the same person or place is recognised under one name on
  other days; the short fragment of the entry (at most 60 characters),
  copied word for word, that the label rests on, and a surrounding excerpt of the entry of up to 240 characters, usually the sentence the fragment
  sits in; the time of the entry; and the time you removed the label from that
  entry, if you did. Both pieces of text stay with the label record, including
  when you remove the label or it stops being shown. The model chooses the labels from your words, and a label
  can be wrong. It is told to record only what is in the entry and never to
  name your mood.
- **Thread choices.** Where an entry left something unfinished (the open
  thread of **Section 3.7-bis**), the day page can offer to keep it in view. We
  store its label (two to six words) and what you did with the offer: kept it,
  declined it, let it go (including an offer you never kept, from Today or from
  Echoes), or returned to it in a later entry (which entry, and when).
- **Replies.** The words you write beneath a reading, up to two per entry; the
  answer shown beneath each (its text, and whether OpenAI wrote it or it is the
  fixed line); whether the safety check flagged your reply; which turn it was; the language of the exchange and a request identifier generated by the app, used to prevent a duplicate submission, kept for as long as the reply; and the times.
- **Removals.** When you remove a label from an entry, its record stays on that
  entry marked *removed*, with the time, so that it is not put back when the
  entry is read again; for a theme, the theme is also taken out of that entry's
  memory record (**Section 3.7-bis**). Restoring the label undoes both. If you
  later edit the entry so that the words a label rests on are gone, the label
  stops being shown, and its record, with its fragment, is kept hidden for as
  long as the entry is kept.

**Why.** To show you, on the day page, on a page for each label that lists
the days sharing it, and in Echoes (your latest themes, with the words each rests on,
your people and places as names, and up to two open threads), what your own words were about; to connect days (the names
and places you have used are sent, as one line, with your next entry, so that
the same person or place is recognised under the same name: **Section 6.4**);
to keep one unfinished thing in front of you on Today for fourteen days if you
choose to and, if you start your next entry from it, to tell the model, with
the label, that you chose to return to it, so that your reading can say whether
today's words are about the same thing (**Section 6.4**); and to answer you when you reply to your reading, and to check that answer against your own words before you see it. None of it ranks you, scores you, opens or
closes a feature, or decides anything about you.

**Lawful basis.** **Article 6(1)(b) GDPR** — *performance of a contract*: the
day page and its replies are part of the journal as the Terms of Use describe
it. For the information in them that can concern your health, which we treat as
all of it, also **Article 9(2)(a) GDPR — your explicit consent**, given when you
accept the Terms of Use and this policy (**Section 2-bis**), and for readers in
Brazil **Article 11, I LGPD**. We say where this is weakest, as we do for the
memory record: labels are not needed to keep a journal. What stands for them is
that you accept them in the documents above, that nothing in them leaves Tides
except to OpenAI as **Section 6.4** lists, that nobody but you sees them, and
that you can end them with the **AI readings** switch.

**Special-category data (Article 9 GDPR).** Labels, fragments, names, thread
labels and replies are your own words, or a short condensation of them, and we
treat them on the same footing as the entry text (**Section 3.2**). They can
name other people (**Section 3.2**, *Other people in what you write*). These
limits are facts about how the app is built, not intentions: a theme can only
be one of the twenty-two values; every fragment must be found, word for word,
in what you write, or it is discarded; there is no label for a mood and none
for a feeling; **an entry flagged by the safety check gets no labels**, and a
reply the check flags is answered by no one (**Section 6.4-bis**); and a reply
is never used to make a record or a label. The model is told to record only
what is in the entry. An instruction to a model is not a guarantee and we do
not offer it as one.

**Nobody at Tides reads them.** There is no admin screen, report or query that
displays a label, a fragment, a thread choice or a reply. They are shown only
in your own app and in your own export. A report that only Tiago runs from the
command line counts, across all of Tides, how many replies, kept, resumed and
dropped threads and labels exist; it counts rows and reads no content.

**Whichever version of Tides you use.** Labels are read on our server from
every entry you write with AI readings on, whichever version of the app
wrote it, including versions released before labels existed. On app
versions released before the one that carries the day page, labels are still
created from your written entries and are kept and exported, but they are not
shown, and there is nothing to remove there. Replies, the kept thread and the
removal of a label need the version of the app that carries the day page.

**How to stop it, and how to remove what exists.**

- **To stop new labels and replies:** turn off **AI readings** in
  **Settings**, under **Your data**. From then on no
  new label is read, no new reading is written and no new reply is accepted.
  Labels, thread choices and replies already written stay, and you can still
  remove a label or manage a thread you kept. A call already under way when you
  switch it off is not cancelled.
- **To remove a label from a day:** use **Not about this** on that day's page.
  It stops the label being shown and used, as described above; the record and
  its fragment stay stored, marked removed.
- **To have them deleted:** write to `hello@example.com` and ask. The app
  has no button for deleting a label, a thread choice or a reply, and we would
  rather say so than describe a control that does not exist. We delete them on
  request, together with any label no other entry of yours mentions;
  **Section 8** lists what is removed when you ask us to delete a whole entry.
  Deleting your account removes them without a request. If you ask us to delete
  an entry, its labels, thread choice and replies go with it.

**Where stored.** Postgres database on Railway, in four tables: `UserLabel`
(your list of names and themes), `LabelMention` (one row for each label on each
entry, holding the fragment), `ThreadChoice` and `EntryReply`.

**How long.** Labels, thread choices and replies: for as long as the entry they
belong to, and all go when you delete your account, under the same terms as
everything else in **Section 5**. A name stays on your account's list until you
delete your account or ask us to remove it, even if you have removed it from
every day. A kept thread stops being shown on Today after fourteen days; that
ends the showing, and does not delete the record. Turning **AI readings** off
does not delete any of it.

**In your export.** The labels with their fragments and whether you removed
them, the thread choices, and the replies with their answers (**Section 8**).

**A pass over earlier entries.** Once, shortly after version 1.14 is published,
we create labels for the written entries of your previous ninety days that have
a record, if you wrote an entry in the five days before the run. **Section 3.7-bis** describes the pass and its limits.

### 3.7-ter What Tides notices (optional)

**Almost all of this section applies only while *What Tides notices* is
switched on.** It is off until you switch it on. Tides offers it to you
once, in a short introduction shown after you have checked in at least once,
with a choice to switch it on or to skip it; on an account made before
version 1.12, the introduction comes after you accept the updated Terms of
Use and this policy (**Section 2-bis**). You can also switch it on, and off,
at any time in **Settings → Your data → What Tides notices**. Where a birth
date you gave us shows that you are under 16, Tides does not offer it at
all. If you skip the introduction, or your version of Tides does not show
it, none of the processing described here happens, with two small
exceptions described below: the date Tides showed you the introduction, if
it did, and the count of how many accounts have the feature switched on,
have switched it off, or have never switched it on.

**What it is.** Over weeks, Tides looks at your own check-ins for four kinds
of change, and when one holds, it offers it back to you as a short sentence.
There are four kinds and no others:

- your days growing **heavier or lighter** these past weeks than before,
  read from where your mood words sit on the dial;
- a **subject** coming up in more, or fewer, of your days lately;
- a **mood word** you have been choosing more, or less, often lately;
- a subject that tends to come on **heavier or lighter days**, such as
  *"Days that touch on sleep tend to feel heavier."*

Each sentence carries a short line saying how many of your check-ins it rests
on, and since when.

**What it reads, and what it never reads.** From each check-in you saved in
the **180 days** before the day it runs: the mood word you chose, where it
sits on the dial, and when you saved it. Where a memory record exists for
that check-in (**Section 3.7-bis**), it also reads that record's **themes**:
up to three values from a fixed list of twenty-two, such as *work*, *sleep*,
*how your body feels* or *your own worth*. That is all. Each time it runs it
looks back over the 180 days before, so check-ins you saved before you
switched it on are read too. **It never reads your entry text**,
and never the record's keywords, mood signal or open thread. It does not
read how strongly you said a mood word applied, your weather, your place,
your sky, your birth data, your dreams (**Section 3.2-ter**) or your answers
to the optional questions (**Section 3.2-bis**). **A check-in flagged by the
safety check (Section 6.4-bis) is left out entirely**: it is not read and it
is not counted. Themes exist only for check-ins with written words
saved while **AI readings** was on; with AI readings off, no new
themes are written, and *What Tides notices* works from your mood words and
the themes already kept within those 180 days.

**How a conclusion forms.** On our server, with plain statistics written into
Tides, when you save a check-in. **No AI model is involved, and nothing is
sent to OpenAI or to anyone else to form a conclusion or to show it.**
Nothing from *What Tides notices* goes into your daily reading or any other
reading. Conclusions form slowly, and a sentence is offered only once your
check-ins support it to a set level. Each conclusion carries an
internal measure of how well your check-ins support it. That measure is about
the pattern, not about you; it is never shown in the app, and it is in your
export. A conclusion closes, and leaves the page, when your check-ins stop
supporting it.

**Where you see it.** In two places only: a page on **You** called *What
Tides has noticed*, and, on **Echoes**, at most one sentence a day from app version 1.3.1. Older builds show up to two at a time from the wider list our server returns. We record our daily pick, not their actual display count.
It never appears on **Today**, in a notification, in an email, on a widget
or on a share card, and nobody else can see it.

**What you can do with a sentence.** **Sounds like me** keeps it, marked as
yours. **Not really** sets it aside: it moves to *Set aside* and does not
come back on its own. **Undo** takes back an answer, and **Restore** returns
a set-aside sentence to the page. We keep each answer you give, with the
time you gave it, so that your answer holds for as long as the conclusion it
answers is kept.

**What it is not.** It is not a diagnosis, a test, a score of you or a
judgement. It is an automated evaluation of personal aspects of you, so
under **Article 4(4) GDPR** it is profiling, and we call it that. It is shown
to you and to nobody else. It decides nothing: it grants you nothing,
withholds nothing, prices nothing, changes nothing else Tides offers you,
and ranks you against nobody, so it is not an automated decision under
**Article 22 GDPR**. Nobody at Tides reads these conclusions. There is no
admin screen, report or query that displays them for anyone's account; the
only places they are shown are your app and your export. The counts at the
end of this section read only that a conclusion formed, that an answer was
given or that a sentence was shown, and never what any of them said.

**Why.** So that Tides can tell you something about your own days that a
single day cannot show, and so that you, not Tides, decide whether it is
true of you.

**Lawful basis.** **Article 6(1)(a) GDPR — consent**, together with
**Article 9(2)(a) GDPR — explicit consent**, because some of these sentences
can say something about your health. *"Days that touch on how your body
feels tend to feel heavier"* is one; so, read across weeks, is a sentence
saying your days have grown heavier. As a precaution we treat every
conclusion, your answers, and the note of which sentences were shown to you
as health information (**Section 2-bis**). Your consent is given on the terms
set out in this section, which the Terms of Use describe too, and it takes
effect when you switch the feature on, in the introduction or in Settings.
We record when you last switched it on, the language Tides was in, and a
label for the text you were shown when you did; if you switch it off, we
record when you last did. Switching it off withdraws your consent (**Article 7(3) GDPR**).
Nothing else in Tides depends on it. For people in Brazil, the basis is
consent under **Article 11, I LGPD**, which you can revoke the same way
(**Article 8, §5**; **Section 7.1**).

**The introduction.** Whether you switch the feature on or skip it, we
record the date Tides showed you the introduction (`awarenessIntroShownAt`),
so that it is not shown to you again, on this phone or any other. That date
is the only thing skipping records. Its basis is **Article 6(1)(b) GDPR**:
showing the introduction once, and only once, is how the app is described to
you. It is kept as long as your account and deleted with it.

**Switching it off.** **Settings → Your data → What Tides notices.** When
you switch it off, **everything it noticed is erased at once**: every
conclusion, the list of check-ins each one rested on, every answer you gave,
the note of which sentences were shown to you and when, and the day's choice
for **Echoes**. This cannot be undone. If you switch it on again later, it
starts fresh from your check-ins, and conclusions form slowly again. Switching it off does
not delete your check-ins, your memory records (**Section 3.7-bis**) or your
readings. What stays is the record of when you last switched it on and off, and the
date of the introduction, described above, until you delete your account.

**Where stored.** In the Postgres database on Railway, in the
`AwarenessHypothesis` (the conclusions), `AwarenessEvidence` (which
check-ins each one rests on), `AwarenessClaim` (your answers),
`AwarenessOpportunity` (which sentence was shown to you on **Echoes**, on
which day, and whether you answered it) and `AwarenessState` (the day's
choice for **Echoes**, and when a periodic check last ran) tables. The record
of when you switched it on or off, and the date of the introduction, are
fields on your account. The location of that database, and the transfer
position for it, are the ones stated in **Sections 6.2 and 11**. The app does
not save these sentences on your phone; it loads them when it shows them.

**How long.**

- A conclusion that still holds: kept while it holds.
- A conclusion that has closed: deleted once 180 days have passed since it
  closed, together with the list of check-ins it rested on.
- A conclusion you set aside: kept in *Set aside* until you restore it,
  switch the feature off, or delete your account. It does not expire on its
  own.
- Your answers: kept as long as the conclusion they answer is kept, and
  deleted after it.
- The note of which sentence was shown to you on **Echoes**, and when:
  deleted once 180 days have passed.
- The day's choice for **Echoes**: one entry, replaced each day.
- The two 180-day deletions above run the next time Tides updates or loads
  what it noticed for you, which happens when you save a check-in or open
  the page. If you never come back, they wait for that, and everything goes
  when you delete your account.
- All of it is erased at once when you switch the feature off, and when you
  delete your account.
- If you ask us to delete a single check-in (**Section 8**), we delete the
  check-in. We do not yet have a way to remove one check-in on its own from
  the conclusions that rest on it: a conclusion can keep that check-in's
  internal identifier and its day — never its words or its mood — in the list
  it rests on. Switching *What Tides notices* off removes all of it at once.

**In your export.** Your export file (**Section 8**) contains
`awarenessHypotheses`, `awarenessClaims`, `awarenessOpportunities` and
`awarenessState`, and, in your account details, `awarenessConsent` (whether
the feature is on, when you switched it on and off, the language and the
label of the text) and `awarenessIntroShownAt`. Each conclusion is listed
under our internal names rather than as the sentence you saw: its kind, the
theme or the position on the dial, its direction, its status, its internal
measure, when it formed and closed, and the check-ins or days it rests on.
If any of it is unclear, write to us and we will explain it.

**Counting across all of Tides.** To see whether these sentences are shown
too often, and whether the feature is worth keeping, we count the following
on the page described in **Section 3.15**. Each is one number for all of
Tides together, never one per person, and none is shown when it would
describe between one and four people:

- **How many conclusions formed** in a period. This reads only that a
  conclusion was created, and when.
- **How many answers of each kind were given**: *Sounds like me*, *Not
  really* and *Undo*. This reads which of the three you tapped, and when,
  and never which sentence you answered.
- **How many sentences were shown on Echoes, and how many of them were
  answered.** This reads whether each shown sentence was answered, and when,
  and never which sentence it was.

These three read records we treat as health information, so they rest on
the same consent as the rest of this section. Switching the feature off
erases those records, and with them your part in the three counts.

- **How many accounts have the feature switched on, have switched it off,
  or have never switched it on.** This reads the dates on your account that
  record when you switched it on and off. Its basis is **Article 6(1)(f)
  GDPR — our legitimate interest** in knowing whether a feature is used
  before we keep building it, weighed against yours: it shows nobody
  anything about you and leaves no trace on your account. You can object
  (**Section 7**), and we will leave your account out.

To withhold a small number, each count also works out how many different
people it covers; that is the only use it makes of whose a record is.
Nothing is kept per account to make any of these counts, and nothing is
sent from your phone for them.

**If you are in Brazil**, **Section 7.1** sets out how this rests under the
LGPD, including your right under its Article 20 to ask for a review.

### 3.8 Authentication state

**What.** A hashed refresh token, the time the session was created, the
time it was last used, the time it expires, and (if applicable) the time it
was revoked. The table also has a place for a user-agent string; Tides has
never filled it in.

**Why.** To keep you signed in on the device you signed in from, and to
allow you to sign out (revoking the refresh token) from Settings. The page
described in **Section 3.15** also reads one of these fields, on the basis
named there: the time a session was last used, to count how many accounts
used Tides in the last day, week and month, to keep those totals for each
day, and to count how many recently active accounts run an app that does
not report its version (**Section 3.8-ter**).

**Two different things are called a refresh token, and they are not the
same.** This one is Tides' own: minted by our server, held on your device,
stored here only as a one-way hash, and good for nothing except keeping you
signed in to Tides. The other, described in **Section 3.1**, is Apple's, and
it exists only so that deleting your account can also end Tides'
authorization at Apple. Neither can do the other's job.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*.

**Where stored.** Postgres database on Railway, in the `Session` table.

**How long.** Until you sign out, until the session expires, or until you
delete your account.

### 3.8-bis The codes we send to confirm an address or reset a password

This section is about a small, short-lived record that exists only if you use
an email address and a password. It is plumbing rather than anything about
you, and we describe it because **Section 3** sets out to name every category
of personal data Tides holds, and a category left out of an exhaustive list
is a defect rather than an omission.

**What.** While a six-digit code is live, we keep one row holding: the
address it was sent to, what it is for (confirming an address, or setting a
new password), **a one-way keyed hash of the code rather than the code
itself**, how many times it has been tried, and the moment it stops working.
Where the code is confirming a new account, the row also holds the hash of
the password that is waiting on that confirmation — not the password. We do
not keep the code. We do not keep the message.

**Why.** So that the number you type back can be checked against the number
we sent, and so that somebody guessing at it runs out of attempts.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*. Proving
that you control the address is how the account you asked for is created, and
how you get back into it if you lose your password. There is no less
intrusive way to establish it.

**Where stored.** Postgres database on Railway, in the `EmailAuthToken`
table, alongside everything else in **Section 3**.

**How long.** Barely any time at all, and we would rather state the rule than
a number that could go stale:

- **A code that works is destroyed the moment it is used.** What survives is
  a date on your account saying the address was confirmed, or that the
  password was changed — not the code, and not a record of the attempt.
- **Asking for a new code destroys the one before it.** Only one code is ever
  live for an address and purpose at a time.
- **A code that is never used stops working within minutes**, and the row
  holding it is removed within a day of that, by a job that runs every hour.
- **Nothing here outlives your account.** If the address became an account,
  these rows are removed with it (**Section 5**). If it never did — you typed
  an address and never confirmed it, or somebody typed yours — the row goes
  on the same schedule anyway, and nothing of the code or the password that
  was waiting on it remains.

### 3.8-ter Which version of the app you use

**What.** Each request the app makes to our server carries two short
labels: which platform it runs on (`ios` or `android`), and the version
number of the app, such as `1.2.0`. Since version 1.13 of this policy we keep
them, on your account: one row for each platform and app version your
account has used, with when we first saw it and when we last did. A row is
updated about once an hour at most. Nothing else from the request is kept
with it: no device model, no operating-system version, no identifier of
your phone and no IP address. A version of the app that does not send these
labels leaves nothing to keep.

**Why.** So that we know when an older version of Tides is no longer in use.
Older versions keep working against our server, and we change the server
only in ways they can still read; this record is how we know which versions
are still in use before we retire anything one of them needs. The page
described in **Section 3.15** shows how many accounts last used each
version and, in its list of accounts, the latest version each one used.

**Lawful basis.** **Article 6(1)(f) GDPR — our legitimate interest** in
not breaking Tides for people who have not updated it, weighed against
yours: the record is two labels and two dates, it says nothing about what
you do in Tides, and nobody but us sees it. You can object (**Section 7**),
and we will delete it and stop keeping it for your account. For people in
Brazil, the basis is legitimate interest under **Article 7, IX LGPD**,
weighed under **Article 10**.

**Where stored.** Postgres database on Railway, in the `ClientSighting`
table (**Section 6.2**).

**How long.** Until you delete your account. It is deleted with it.

**In your export.** Your export file (**Section 8**) contains every row, as
`clientSightings`.

### 3.8-quater The server request log

Each request to our server leaves a technical log: when it arrived, its request identifier, method and requested web address, the version header it carries, the host, the remote network address and port, and the response status and timing. Private record identifiers in the address and paging cursors are masked. The request log does not include the request body, your entry text or a voice recording. We use it to diagnose failures and keep the service secure and working. It is held by Railway (**Section 6.2**). Railway documents a seven-day log-retention window for our Hobby plan, but says that upgrading a plan can restore older logs. We therefore do not promise permanent deletion after seven days; the final deletion period beyond that window has not been verified. Deleting your account does not itself erase these logs. The basis is **Article 6(1)(f) GDPR**, our legitimate interest in operating and protecting the service; you can object (**Section 7**). For people in Brazil, the basis is **Article 7, IX LGPD**.

### 3.9 Notification preferences

**What.** Your notification settings. These are: a master switch; a
separate on/off switch for each of the four things Tides can notify you
about — a new moon phase, the moon changing zodiac sign, something new
appearing in Echoes, and a daily reminder; and **the hour of the day you pick for
that daily reminder** (20:00 unless you change it). Alongside these, the
app keeps the small amount of bookkeeping it needs to respect its own
frequency limits: when a notification last fired, how many have fired so
far this week, when that weekly counter last reset, the times of the moon-phase notices it has already scheduled, and the identifiers of
the insights it has already told you about, so the same one is not
announced twice.

We call out the reminder hour specifically, because it is a different kind
of information from an on/off switch: the hour you choose is usually an
hour you have to yourself, and that is worth naming rather than burying in
the word "preferences."

**Why.** To honour what you chose in the notification invitation on the page of a newly saved day and what you change in Settings, to send the daily reminder at the hour you asked for rather than one we picked, and to keep Tides inside its own limits. What each of the four does is described here from what the app does, not from the wording on the screens that switch them on:

- **New in Echoes** fires on your phone, while the app is open, when the list of items Tides prepares for Echoes contains one that the phone has not yet told you about. That list holds the patterns worked out from your entries (**Section 3.2**) and, if the astrology layer is on, items about the sky. *What Tides notices* (**Section 3.7-ter**) is loaded separately and never triggers a notice. One tentative item that rotates every week is never announced. The notice names Echoes and does not carry the item's text: with the astrology layer on it says there is something new in Echoes, and with it off that there is a new pattern from your entries. It is not the daily reading you receive after saving an entry, which appears on screen and sends no notification.
- **Moon phase** fires at a new, quarter or full moon, about four times a month, scheduled ahead on your phone.
- **Moon sign** (offered in Settings only) fires when the moon enters a new sign, roughly every two to three days.
- **A moment to write**, the daily reminder, arrives at the hour you set (20:00 unless you change it), whichever hour that is, because that one is yours to choose. The app schedules it for the coming days. When it plans them it leaves out a day on which a moon-phase or moon-sign notice is scheduled and, for today, a day on which another notice is already known to have fired or on which its own copy of today's entry shows you have saved. That is a scheduling check made on your phone with what it knows at that moment, telling us nothing; it is not repeated when a notice is delivered.

The limits: New in Echoes and Moon phase share one budget, **at most two between them in a calendar week (counted from Monday), and never both on the same local day**, whether a notice is sent at once or was scheduled ahead (the moon-sign notice and the daily reminder are not counted in that budget); and no sky notification is sent outside the hours of 8:00 and 22:00. The line under each switch in the app says in its own words what fires it and how often; those words can be reworded, and this section describes what the code does. Until version 1.14 this paragraph named the second notice "a new insight" and said "at most two moon-phase or new-insight notifications in a week" without saying that the two share the limit.

**If you turn the Astrology layer off (Section 3.3), the moon-sign
notification stops firing even if its own toggle is still on**; turning
the layer back on resumes it without your having to re-enable the toggle.
The moon-sign preference itself is not changed by this — it stays exactly
as you set it, on your device, described above — only whether Tides acts
on it.

**Lawful basis.** Article 6(1)(a) GDPR — *consent*. Notifications are offered once, at the end of the day page of an entry you save after you first open Tides, once the reading, or the text shown in its place, is there. If you leave that page first, or it shows the support card, the offer waits for a later entry. That invitation shows three rows: **A moment to write** (the daily
reminder, at 20:00), **New in Echoes** and **Moon phase**. Each
has its own switch and its own line saying what triggers it and how often. The line under each says what fires it and how often, in the app's words and consistently with **Why** above: the line under *New in Echoes* names Echoes and the limit of two notices a week shared with the moon phase; the line under *A moment to write* names the hour and that it is planned at most once a day and left out when the app knows you have saved the day or another notice has fired; the line under *Moon phase* names new, quarter and full moons, about four times a month, and the shared limit. Only *a moment to write* starts switched on, and only in the invitation itself: the stored setting for each of the four notifications is off until you
tap **Save** with at least one row on and the device's own notification
permission has been granted. The moon-sign notice is not offered in the invitation; it exists in Settings, where it is off until you switch it on, and
it fires roughly every two to three days, the most frequent of the four.
Whatever the rows show, nothing actually fires unless you also grant the
device's own notification permission: decline it, or never see it because your
device does not show one, and all four preferences are recorded as off
regardless of the states left on screen. That is the shape of the consent: the
switch states are what you are consenting to, the tap on **Save** is the
affirmative act, and the operating system's permission is the independent
gate that has to open before a single notification can reach you. **Not now** turns nothing on and records only that the invitation was seen. The invitation appears once: the app remembers on the phone that it was shown and does not show it again, whether you chose or not. It is offered only to an account that had not finished the earlier setup when it first opened Tides with the version of the app released with this policy or a later one, which includes every new account, and only on a phone where none of the notifications is switched on and no choice has been made in the invitation before; an account made earlier that had finished the earlier setup does not see it. In Settings each of the four switches carries its own line saying the same things. You can change any of the four, individually, in Settings,
at any time, and the change takes effect immediately. Until version 1.14 this
paragraph said that the screen showed all four toggles — the moon-sign one
included — already switched on, each with its own line; it shows three rows, and one of them starts on. Until version 1.15 this paragraph described a Notifications step in onboarding with the same three rows; that step no longer exists, and the same choice is offered on the first day page.

**This default applies to new accounts only.** If your account existed
before this default shipped, nothing about your existing notification
settings changed because of it — an already-off toggle stayed off, an
already-on toggle stayed on, and a toggle you had switched off in Settings
was never switched back on. We do not reinstate a choice you made just because the default for new accounts changed. An account made with an earlier version that had not finished the earlier setup is starting out too: it is offered the invitation once, on the same terms. The invitation turns nothing on unless you save your choices and the operating system permits notifications.

**Where stored.** **On your device only.** All of the above is written to
your device's own encrypted secure storage — the Keychain on iPhone, the
Android Keystore on Android, reached through `expo-secure-store` — and is
**never sent to the Tides server**. There is no
notification column on your account, and no record of any of it in our
database. Tides also has no push-notification token for your device and
sends nothing from our server to your phone: every notification you receive
is scheduled in advance by the app and delivered by the operating system,
on the device, from data that never left it. This means we cannot see
whether you have notifications on, which ones, or at what hour — and
neither can any sub-processor in **Section 6**.

**How long.** Until you change them, or until you sign out of the app or delete your account from the app, which clear the settings and the scheduled notices on that phone. Because these settings are never sent to us, there is nothing on our side to erase, and a request to us cannot reach a copy on another phone; there it is cleared by signing out or deleting the account from that installation. Uninstalling Android Tides normally removes them; on iPhone a value in the Keychain can survive a reinstall, which is one reason to sign out first.

**What the invitation keeps on the phone.** Three single-word markers in the same secure storage, none of them sent to our server: that your account could be offered the invitation (written once, and only when the server's own record of your account showed that you had not finished the earlier setup), that the invitation was shown, and that a choice was made in it. Signing out does not remove them, so the invitation does not come back when you sign in again; uninstalling Android Tides normally removes them, and on iPhone they can survive a reinstall.

### 3.10 Crash reports and performance measurements (Sentry)

Sentry is set up to receive two kinds of thing from Tides, not one. We
separate them here because they are triggered differently, and because a
reader who knew only about the first would be surprised by the second.

**What — crash and error reports.** When the app crashes or throws an
unhandled error, Sentry receives a stack trace, the device model, the
operating-system version, the app version, and a *breadcrumb trail*: a short
record of what the app did in the moments before it failed. A small number of
handled failures are reported the same way, tagged with the operation that
failed (for example, `widget-sync`), so that we learn about breakages that do
not crash the app.

**What a breadcrumb trail contains — the part worth reading closely.** We
would rather be exact than reassuring, so: the trail is made of the network
requests the app sent and the diagnostic messages it logged to itself. A
network breadcrumb records the method, the URL, and the response status of a
call to the Tides server — **not its contents**. Most of those URLs are fixed
paths that reveal only what you were doing (`/api/mood-entries/today`,
`/api/insights/current`, `/api/me`). Some carry more than a path: editing an
entry you had already saved uses a URL containing **that entry's database
identifier**, and paging back through your Journal uses a URL containing the
identifier of the entry the page starts from. A request to change an existing
dream can also carry its dream identifier in the URL (**Section 3.2-ter**).
Those identifiers are random strings that mean nothing outside our database;
they identify *a saved record*, not
you, and they do not travel with your account identifier. When the app pages through your dreams or through the days that share a label, it sends a paging cursor in the URL; the crash reporter and our request logs blank the value of every `cursor` parameter, so that cursor is not sent to Sentry or written to the logs. Fetching today's
entry also carries the start and end timestamps of your local day, from which
your approximate time zone can be read. Loading or answering *What Tides
has noticed* (**Section 3.7-ter**) carries your local date in its URL in the
same way, never a sentence or an answer. Diagnostic breadcrumbs are our own
short messages about internal operations (for example, that a queued change
was dropped) and carry no journal content. **Request and response bodies are
never attached**, so the words you wrote do not travel this way.

**What — performance measurement.** The app is configured with
`tracesSampleRate: 0.2`. That switches on Sentry's performance tracing and
tells it to keep roughly **one measurement in five**. Tracing of this kind
measures how long operations take — how long a request to the Tides server
took to come back, how long the app took to start — and, like a breadcrumb,
a measurement of a network call carries that call's URL and no body.

Two qualifications, because a setting being switched on is not the same thing
as data flowing. The sample rate is deliberately not passed down to the iOS
and Android layers of the Sentry library, so no screen-timing is collected by
the operating-system side of it. And as Tides is currently built, none of the
instrumentation that would *start* such a measurement is registered: there is
no screen-navigation tracing, no tap tracing, and the app starts no
measurements of its own. The setting is therefore live but largely idle. We
describe it here anyway, in the terms above, because the setting is on,
because Apple's App Store label declares performance data on that basis, and
because we would rather disclose a capability we are barely using than let
you discover it for yourself.

**What is never attached to any of it.** We do **not** attach your user
identifier, your email, your name, or any field from your account. The Sentry
setup in `apps/mobile/index.ts` does not call `Sentry.setUser`, and it pins
**`sendDefaultPii: false`** explicitly rather than relying on that being the
library's default — which instructs Sentry never to attach your IP address,
your cookies, or the bodies of your requests to any event, crash or timing
alike. It is pinned in the code precisely so that a future upgrade of the
library cannot quietly turn it on. The words of your entries, the contents
of your mood and dream entries, your birth data, and your location are never
sent to Sentry.

**Why.** For crashes: so that when something breaks for one person, we can
fix it for everyone before it breaks for the next. For timings: so that we
can tell when the app has become slow, and where. Nothing else measures how
the app behaves on your phone: there is no analytics library in it
(**Section 3.12**). The counts in **Section 3.15** are made on our server,
from records it already keeps and from the version your app already reports
with each request (**Section 3.8-ter**).

**Lawful basis.** Article 6(1)(f) GDPR — *legitimate interest*, for both
kinds, on the same balancing test. We have a legitimate interest in keeping
the app working and usable; crash traces and timing measurements are the
minimum needed to diagnose those two failure modes; we attach no identity to
either; the sampling discards four measurements in five before they leave
your phone; and while breadcrumbs and measurement URLs can contain an entry
identifier, they never contain the contents of an entry. Weighed against
that, the intrusion into your privacy is small and does not reach anything
you wrote. We consider the balance to favour processing. You have the right
to object under **Section 7**. The app does not include an in-app toggle for
either; to opt out, write to `hello@example.com` and we will exclude
your device from crash reporting and performance measurement.

**A note on how Apple classifies this.** In the App Store privacy label,
Tides declares crash data and performance data with the purposes *App
Functionality* and *Analytics*, both marked as not linked to your identity
and not used for tracking. *Analytics* is Apple's own name for that bucket
and it is the correct one to pick. It does not mean there is an analytics
library in Tides (**Section 3.12**); the label uses the same word for the
counts in **Section 3.15**.

**Where stored.** Sentry, EU region (`o*.ingest.de.sentry.io`, Frankfurt).
Sub-processor named in **Section 6**.

**How long.** Sentry's default retention (currently 90 days for the free
tier we are on).

### 3.11 Subscription and billing data (Tides+)

**Current release:** Tides+ is switched off. The iPhone app has no purchase or paywall surface; the Android-only astrology depth discussed below does not appear on iPhone. The following describes dormant subscription handling and any historical purchase records.


**Tides+ is switched off at the moment, so nothing in this section is being
collected for anyone: there is no purchase to make and no subscription to
record.** **Section 3.11-bis** describes that state, and the two things it
does change about your data. This section describes Tides+ as it works when
it is switched on, and it applies again, unchanged, when it is.

**What.** Tides offers an optional paid subscription, **Tides+**, sold as
an auto-renewing monthly or yearly subscription through the **App Store**
on iPhone and through **Google Play** on Android. On each platform the
store, not Tides, is the merchant of record: Apple sells it to you on
iPhone, Google sells it to you on Android, and we are paid by them
afterwards.
(Separately, when Tides+ is switched on, every new account is given
fourteen free days of it by us at sign-up. That free period is not a
purchase — no store, no payment method, no billing data of any kind — and
it is described in the Terms of Use, **Section 3-bis.4**. **While Tides+ is
switched off (Section 3.11-bis) that grant is not made, and a new account
carries no trial date at all**, because there is nothing for a trial to
open: the depth is there from the start.) If you subscribe, we process:

- Your **entitlement status** — a single flag on your account recording
  whether Tides+ is currently active.
- A **subscription event ledger** — one record per subscription event that
  RevenueCat (**Section 6.6**) notifies our server about. Each record
  stores: the event type (purchase, renewal, cancellation, billing issue,
  expiration), the product identifier (which plan), **which store the
  purchase came from** (the App Store or Google Play), the period type the
  store reports (Tides+ is sold without a store trial, so this is a paid
  period), the expiry date of the current period, and the time we received
  the event. Records are keyed to your account.
- A **preview ledger**. If you use Tides on the free tier, the app
  occasionally shows a one-time preview ("glimpse") of a Tides+ surface.
  We record which surface was previewed and when, keyed to your account,
  solely so the app does not show you previews too often. Nothing else —
  no taps, no screen views, no reading behaviour — is recorded. While
  Tides+ is switched off (**Section 3.11-bis**) there is no free tier to
  preview to, so no preview is shown and no such record is written for
  anyone.

**What we never see.** Your payment card or bank details. Payment is
collected entirely by the store you bought through — Apple on iPhone,
Google on Android. Neither Tides nor RevenueCat receives your card number.

**Why.** To know whether to unlock Tides+ on your account, to keep your
access correct across devices and reinstalls, and to be able to
reconstruct what happened if you dispute a charge or your subscription
state looks wrong.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract* (the
subscription is the contract). The subscription event ledger additionally
rests on Article 6(1)(f) — *legitimate interest* in resolving billing
disputes and preventing entitlement fraud; the balancing test favours
processing because the ledger contains no journal content and records only
events you initiated through the store.

**Where stored.** Postgres database on Railway (`SubscriptionAudit`
table, the `isPremium` flag on the `User` table, and the `GlimpseEvent`
table). Purchase validation happens at RevenueCat — see **Section 6.6**.

**How long.** Until you delete your account; all three records above are
deleted with the account. The store you bought through — Apple or Google —
keeps its own record of your purchases under its own policies, which we do
not control; RevenueCat's retention is described in its privacy policy
(**Section 6.6**).

### 3.11-bis While Tides+ is switched off

**In plain language.** Tides+ is switched off. Not removed — switched off.
Every account can use every feature offered on its platform at no charge, and there is nothing to buy. Android-only astrology depth does not appear on iPhone. When this policy describes processing *on a Tides+ account*, the entitlement is open while Tides+ is off, but platform availability and the AI readings choice still govern what actually happens.

**What that changes about your data, which is not nothing.** Two things that
used to happen only on a Tides+ account now happen on every account where
the **AI readings** toggle is on:

- the short record we keep of what each of your entries was about — what it
  holds, and the three ways to stop it or have it removed, are in **Section
  3.7-bis**; and
- the digest built from that record, which was sent to OpenAI with your
  daily reading until version 1.10 and no longer is. What goes beside your
  reading now is described in **Section 6.4**, and one clause of it can
  still be read from that record.

Nothing about *what* either of those is, or *who* receives it, changed. What
changed is who they happen to. If you would rather they did not happen to
you, the **AI readings** toggle in **Settings**, under **Your data**,
stops both going forward, along with everything else described in **Section
6.4**.

**What it does not change.** No new field is asked of you. No new company
receives anything, in no new country. Nothing is charged, and no payment
details exist to charge. Nothing about your entries, your birth data, your
location or your notifications moved. And having the Tides+ depth is not the
same thing as having the birth data some of that depth is computed from: on Android only, the
weekly horoscope and the natal story are still written from your chart, so
they exist only if you have given us a birth date and a birth place and left
the **Astrology** switch on (**Section 3.3**). An account without those gets
no weekly horoscope, and we do not prepare one for it.

**No free days are granted while this lasts.** Every new account used to be
given fourteen free days of Tides+ at sign-up. While Tides+ is switched off
that grant is not made, and a new account carries no trial date at all —
there is nothing for a trial to open, because the depth is there from the
start. **Section 3.11** and the Terms of Use, **Section 3-bis.4**, describe
the grant as it works when Tides+ is switched on.

**When it started.** 6 September 2026, on our server. This section was
published on 7 September 2026, a day later. **Section 12** says what we
think of that order, in the terms this document uses for its own mistakes.

**When it ends.** We do not know. It ends when Tides is no longer small, and
when it does we will change this section, and the sections it points at,
**before** anything changes — with a new version number and the notice
described in **Section 12**.

### 3.12 What we do not collect

This list is part of the policy. If we add anything to this list, we will
update the policy and the **last updated** date at the top.

- **No product-analytics SDK.** No Mixpanel, no Amplitude, no PostHog, no
  Segment, no Firebase Analytics, no Google Analytics, no Adjust, no
  Bugsnag. We have not integrated a product-analytics library on either
  platform; what the crash reporter sends is set out in **Section 3.10**.
  **We do count how Tides is used**, on our server, from the records it
  already keeps: sign-ups and how far new accounts get, whether people come
  back week after week, check-ins, mood words, which features are switched
  on, what the AI costs and which versions of the app are in use, on a page
  only Tiago sees, together with a list of accounts showing their activity.
  **Section 3.15** sets out what it counts, what it withholds when numbers
  are small, and what it never reads. Until version 1.13 this paragraph said
  we measure no retention or feature usage and build no funnels or cohorts.
  That page has counted returns and weekly cohorts since June 2026, and
  switched-on features and first check-ins since September 2026; **Section
  12** says so. Play Console shows us aggregate install counts, App Store
  Connect shows us the same on iPhone, and RevenueCat shows us aggregate
  subscription counts (how many subscriptions are active); none of the three
  tells us what any individual does inside the app.

  **The word *Analytics* on the App Store label, named plainly.** Apple's App
  Store privacy label has a purpose it calls *Analytics*, and we tick it for
  two things: the crash reports and performance timings in **Section
  3.10**, and the counts in **Section 3.15**. If you read the label you will
  see the word next to Tides. It refers to those two and nothing else: not
  an analytics library, not tracking, and not advertising.
- **No payment card details.** The App Store or Google Play processes the
  payment for Tides+. We never receive or store your card number, bank
  account, or billing address.
- **No advertising identifiers, and no tracking.** On Android we do not read
  the Advertising ID and do not request the `AD_ID` permission. On iPhone we
  do not request the IDFA, and **Tides never shows you the App Tracking
  Transparency prompt** — the app declares `NSPrivacyTracking: false` with an
  empty list of tracking domains, and there is no tracking library in it to
  ask on behalf of. Tides has no advertising partners on either platform,
  and nothing in Tides follows you into another app or website.
- **No background location.** See **Section 3.4**.
- **No biometric data.** Tides itself uses no biometric anything: there is
  no fingerprint or face lock on the app, no biometric gate on your journal,
  and no biometric information of any kind reaches us or is stored by us.

  **Sign in with Apple is often completed with Face ID or Touch ID, and that
  is worth one exact sentence rather than a reassuring one.** When it
  happens, it happens **entirely on your phone**, between you and iOS,
  against Apple's own system — Apple states that the biometric template
  never leaves your device's secure hardware. Nothing biometric is sent to
  Apple's servers by that check, and nothing biometric is sent to Tides.
  What reaches Tides is
  only the *result*: a signed token saying that an Apple account authorised
  this sign-in. We neither ask for the biometric step nor can tell whether
  it happened; you could as easily have typed your Apple ID password.
  On Android you can sign in with Google or an email address and password; on iPhone you can also use Sign in with Apple (**Section 3.1**). None of these methods gives Tides biometric data.

  Tides does not invoke Face ID itself and does not collect biometrics. The iPhone build disables the secure-storage library’s Face ID prompt.
- **No contacts, calendar, photos or camera access.** Tides does not request or read them. **The microphone is used only if you choose to speak an entry** (**Section 3.2-quinquies**): Tides does not request it at any other time, and it does not record in the background. Until version 1.16 this bullet said Tides does not request or read the microphone; **Section 12** says why that changed. iPhone may ask for foreground location and, on iOS 18 or later only if you turn on the separate Apple Health setting, permission to write a State of Mind record. It does not request Health read access (Section 3.2-quater). Android may ask for foreground precise or approximate location, notifications and the ordinary permissions needed by its widgets and reminders. It does not request background location.
- **No social-graph data.** Tides has no friends list, no following, and
  no public profiles. In the Android app, the only thing you can send outward to another
  person from Tides is
  the weekly horoscope card described in **Section 3.13**, and only if
  you choose to tap share — it carries none of your own writing, and
  nothing about that share reaches us. Outside of that one,
  user-initiated action, nothing leaves your account without you asking
  for it. Names of other people that you write about stay in your own journal
  text and in the labels, threads, readings and replies described in
  **Sections 3.2 and 3.7-quater**; they are scoped to your account and never
  matched with another account or with anyone outside Tides.
- **No data sales or cross-context behavioural advertising.** We do not
  sell, rent, or share your personal data with third parties for their
  own commercial purposes. The sub-processors in **Section 6** process
  your data only on our behalf and only for the purposes named.
- **No automated decision-making with legal or significant effects on
  you (Article 22 GDPR).** Tides shows you astrology-flavoured insights,
  and, if you switch it on, sentences about how your days change
  (**Section 3.7-ter**), labels on each day (**Section 3.7-quater**) and an
  answer to a reply; it does not decide anything *about* you, does not
  score you, does not grant or deny anything based on either, and does not
  modify your account state without your input.

### 3.13 Sharing your weekly horoscope card
**Android only.** The iPhone app has no horoscope card or astrology share action.


**What.** If you have a weekly horoscope and you are looking at it in the
app, Tides lets you generate a shareable image — a card carrying a night-sky illustration chosen by the week (the same for everyone that week, never drawn from your own chart; a starry background if the bundled illustration cannot be shown), the week's date range, the horoscope's title and its opening lines, a one-line note that it is for reflection, not prediction or advice, and the Tides name and web address. The illustration is one of four fixed illustrations that ship inside the app, picked by the week; it is not the weekly illustration of **Section 3.6-bis**, which the card never uses, and nothing is downloaded to make the card. **The card carries no name, no birth data, no city or
location, no mood, no descriptor, and no word you wrote yourself.** It is
built only from the horoscope text already stored on your account and
already visible to you in the app (**Section 3.7**).

**How it is made, and where it goes.** The card is drawn entirely on your
device. Nothing is uploaded to build it: there is no server round-trip to
render it, no hosted copy, no link, and no shortlink. Once the image
exists on your device, it is handed to your device's own share screen —
the same system-level sheet any app uses to share a photo or a file — and
from that point on, where it goes is entirely up to you. **We do not see,
log, or record that you shared it, who you shared it with, or where it
ended up.** Tides has no share-button telemetry: we cannot tell whether
the share screen was opened, closed without sharing, or completed.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract* —
for generating the image, on the same basis as storing the insight itself
(**Section 3.7**). No new lawful basis and no new sub-processor is
engaged by this feature; it does not change anything about what is sent
to OpenAI (**Section 6.4**) or stored on our server.

**Where Tides' responsibility ends.** It ends at the share screen.
Composing the card, on your device, from your own horoscope, is something
we do. Choosing to send that card to a person, a group chat, or a public
post is something you do — Tides has no say in who you pick, no
visibility into it, and no way to withdraw it once it has left your
device. If you post the card somewhere public, whatever happens to it
there is between you and wherever you posted it.

**Where stored.** The image file lives briefly in a temporary folder on
your device while the share screen is open. Tides does not delete it the moment
sharing ends: it can stay in the device's cache until the next card is made or the
system clears the cache, and it is removed if sharing is unavailable or fails. No copy
is kept on our server.

**How long.** The image is not uploaded or kept by Tides anywhere but in that
device cache, as above. The horoscope it is drawn from
is retained exactly as described in **Section 3.7** and **Section 5**.

---

### 3.14 Essays on your You page

**This section applies only to a version of Tides that shows essays on your
You page.** If yours does not, nothing described here happens to you.

**What they are.** Short essays, written by us and not generated for you: each
one is the same text for everyone who is offered it, and no AI writes it or
changes it for you. Your **You** page offers you one at a time, and shows the
ones you have chosen to keep.

**How the essay offered to you is chosen: on your phone, from your own
check-ins.** The app makes the choice on your phone. It uses the same reading
of your recent check-ins that draws your **You** page (**Section 3.2**):
whether, across your last thirty check-ins, one of the five mood words clearly
leads. It reads only those mood words — not what you wrote, not your dreams,
and not your answers to the optional questions (**Section 3.2-bis**). It can
also use whether the days are getting longer or shorter where you are, which
the app works out from the latitude of your location. With fewer than five
check-ins, or no clear lead, it offers an essay meant for anyone. The choice
holds for a week, so the essay does not change each time you look.

Our server does not make that choice and is not told about it. It sends every
phone the same list of essays; it is not told the reading, which essay your
phone offered you, or why. Nothing about the choice is stored, on our server
or on your phone. The app never tells you why an essay was offered, and never
names how you have been feeling.

Under **Article 4(4) GDPR** this is profiling — the same reading as the drawing
on your **You** page, put to a second use — and we call it that, as we do the
drawing. Where it runs does not change what it is: we wrote the code that makes
the choice, so the choice is ours to answer for. Like the drawing, it is made
for you and shown to nobody else. It is not a decision within the meaning of
**Article 22 GDPR**: it chooses which of a small number of essays you see this
week, and nothing else in Tides depends on it. It grants you nothing, prices
nothing, and ranks you against nobody. While the support card described in
**Section 6.4-bis** is showing, no essay is offered in its place.

**What we store, and only if you act.** Nothing is stored because an essay was
offered to you. If you tap **Keep this**, we store which essay and when. If you
tap **Not for me**, we store which essay and when, so that it is not offered
to you again. If you tap **Stop keeping** on an essay you kept in an earlier
week, we store when you did, so that it does not come straight back as this
week's essay. Our database also stamps each of these records with when it was
created and last changed. That is all: we do not record that an essay was
offered, opened or read, how far you read or for how long, and nothing in the
app marks an essay as read.

**What that record can say about you.** Each essay is written around a theme,
and some around a mood. Because the essay you are offered is chosen from your
check-ins, a record that you kept or declined one can hint at how your
check-ins were leaning at the time. We do not read it that way. We use it only
to show you the essays you keep and to stop offering the ones you declined,
and, with everyone else's, to count how many essays were kept, declined and
released across all of Tides in a period (**Section 3.15**). That count reads
when you acted and never which essay. It
is not sent to OpenAI or to any other AI provider, and it plays no part in your
daily reading, the memory record (**Section 3.7-bis**), your patterns, or your
weekly letter. It is never on a share card or a home-screen widget. It
adds nothing we did not already hold: the check-ins it could hint at are
already on your account (**Section 3.2**).

**Why.** So that what you keep stays kept and what you decline stays gone, on
any phone you sign in on, and after a reinstall.

**Lawful basis.** Article 6(1)(b) GDPR — *performance of a contract*. Offering
you an essay that fits your recent weeks, and holding to the choices you make
about it, is what this feature is.

**Where stored.** Postgres database on Railway in the United States (`us-west2`, California), in the `EssayState` table. **Copies also rest on your phone**,
encrypted in the same way as the copies of your entries (**Section 3.2**): the
essays themselves, and your keep and decline choices, so that your **You**
page opens without waiting for the network. They are erased when you sign out
or delete your account from the app, and uninstalling Tides removes them.

**How long.** A keep lasts until you stop keeping the essay. A decline lasts until you delete your account, unless you undo it. If you stop keeping an essay and ask Tides not to offer it again that week, we keep the release time for eight days; it is cleared when the app next requests your essay choices after that time. Once a record has no keep, decline or release time, it is deleted. **Delete account** removes all of it, from the live database immediately. You can also ask us at
`hello@example.com` to delete any of these records without closing your
account; if we delete a decline, that essay can be offered to you again.

**In your export.** Your export file (**Section 8**) contains every essay
record we hold for you: which essay, and when you kept it, declined it, or
stopped keeping it.

### 3.15 The page where we count how Tides is used

**What it is.** A private web page that only Tiago Oliver Pinheiro Oliveira
uses. It opens only for a Google account on a list kept in our server's
settings, and signing in to it creates no Tides account. It reads the
records Tides already keeps for the purposes in the rest of **Section 3**
and works out totals from them each time it is opened. Three things are
kept for it: which version of the app your phone runs (**Section 3.8-ter**),
and two tables of daily totals, one of AI calls and one of active accounts,
which hold no account and say nothing about anyone. Accounts on the page's
own list are left out of it, apart from the daily totals of AI calls, which
record no account and so cannot leave one out. It has existed, in a smaller
form, since June 2026, and until version 1.13 this policy did not describe
it (**Section 12**).

**What it counts, for all of Tides together, and never per person.**

- **Accounts.** How many were made each day and each week; which of the
  three ways to sign in each uses (Apple, Google, or an email address and a
  password); their app language and reading style; how far new accounts get
  in their first two weeks (finishing onboarding, a first check-in, how many
  check-ins and on how many days) and how long the first check-in took; and,
  for the accounts made in each week, how many came back in each week after,
  and on the second, seventh and thirtieth day.
- **Activity.** How many accounts used Tides, and how many checked in, in
  the last day, week and month. The totals of accounts that used Tides are
  kept for each day.
- **Check-ins.** How many there are each day and each week, how many people
  made them, on how many days of a week each person checked in, how long the
  gaps are between one person's check-ins, and how many have written words
  written in them. That last is a yes or no worked out inside the database;
  the entry text itself is never read out of it.
- **Moods.** How often each mood word and each intensity is chosen, overall
  and day by day, and the average intensity each day. For accounts with the
  astrology layer working, how mood words fall across sun signs.
- **Astrology.** How many accounts gave birth details or a birth time, have
  a full or a partial chart, have the layer working, or switched it on with
  details missing, and how many fall under each sun sign.
- **Features and documents.** How many accounts have **AI readings**,
  **Entries that return** and the dream journal switched on; how many are
  marked as having joined while Tides+ was switched off; how many essays
  were kept, declined and released (**Section 3.14**); and how many
  accounts accepted the current Terms of Use and this policy, chose **Not
  now**, or have not answered yet (**Section 2-bis**).
- **AI.** How many AI calls each part of Tides made each day, how many
  failed, how many tokens they used, and how often a reading fell back to
  text we prepared in advance.
- **App versions.** How many accounts last used each version, on each
  platform (**Section 3.8-ter**).
- **Dreams, memory records, the questions and *What Tides notices*.** How
  many dreams were saved each week (**Section 3.2-ter**); how many memory
  records were written each week (**Section 3.7-bis**); how many sets of
  answers to the optional questions were kept, and how many accounts said
  yes to them, said no or were never asked (**Section 3.2-bis**); and the
  counts about *What Tides notices* (**Section 3.7-ter**). The server
  does not show any of these when it would describe between one and four
  people. A zero, which describes nobody, is shown.

**Small numbers.** Apart from the last item above, only the view of mood
words across sun signs is withheld when it is small: any sign held by fewer
than ten people. Everything else is shown as it is, and while Tides is small
a number can be very small. A day on which one person checked in shows one
check-in, that person's mood word, and their intensity as the day's average.
Only Tiago sees it, and it is never published.

**The list of accounts.** The page also lists accounts one at a time, so
that Tiago can answer a support request and see whose app is out of date.
For each account it shows the email address; when the account was made,
finished onboarding and last signed in; when it was last active and last
checked in; how many check-ins it has, in all and in the last 30 days; its
app language; its sun sign, where the astrology layer worked one out; and
the latest app version it used. It can be searched by email address, and
sorted and filtered by those columns. It shows nothing from inside an entry.

**What it never reads.** The text of an entry; the words of a dream; an answer to
the optional questions; the keywords, themes or open thread of a memory
record; what a conclusion of *What Tides notices* rests on or says; the text
or the context of a reading; your location or the places of your entries;
or the safety flag in **Section 6.4-bis**, so the promise there, that no
admin surface shows flags, still holds. It never shows a birth date, time or
place: it reads those details only to check whether an account's astrology
is complete, and for the sun sign it reads the sign from the chart.
A test in our code fails if any file behind the page names one of the
fields in this paragraph, apart from those two reads of birth details and
the chart.

**Lawful basis.** For most of the page, **Article 6(1)(f) GDPR — our
legitimate interest** in knowing whether Tides works and is used: whether
people come back, which parts they use, what the AI costs, and which
versions of the app are still in use, so that we build what helps and break
nothing. We weighed it against yours. The totals show nothing about any one
person, the counts about dreams, memory records, the questions and *What
Tides notices* are not shown when they would describe between one and four
people, the list of accounts shows activity and never content, only Tiago
sees the page, nothing on it is shared with anyone, and nothing is collected
for it
apart from **Section 3.8-ter**. Two parts rest on your consent instead, as
their own sections say: three of the counts about *What Tides notices*
(**Section 3.7-ter**), and the count of kept sets of answers, which rests on the
permission you gave for the questions (**Section 3.2-bis**). Where a count
reads what we treat as health information (your check-ins and moods, your
dreams, your memory records, your sets of answers to the questions, *What
Tides notices*), the
condition is your **explicit consent under Article 9(2)(a) GDPR**: for your
journal, given when you accept the Terms of Use and this policy (**Section
2-bis**); for the questions, on their own screen; and for *What Tides
notices*, when you switch it on. For people in Brazil, the bases are
legitimate interest under **Article 7, IX LGPD**, weighed under **Article
10**, and, for the counts about health information, consent under
**Article 11, I LGPD**.

**Your right to object, and to be left out.** You can object to the page
(**Article 21 GDPR**; **Article 18, §2 LGPD**) by writing to
`hello@example.com`, and we will leave your account out of it: out of
every count and out of the list. If what you want is to withdraw your
consent only for the counts that read health information, write and say
so; we leave your account out of them, and nothing else in Tides changes.

**Where.** The page is served from Railway and reads our database there
(**Section 6.2**). Nothing on it is sent to anyone else.

**How long.** The totals are worked out when the page is opened, held in
the server's memory for at most a minute, and not stored. The two tables of
daily totals are kept, and hold no account. The list of accounts is read
live from the accounts themselves, so your row goes when your account goes.

## 4. What we will not do

Some of the things we do not do are not just absent — they are foreclosed
by how Tides is built. We list them here because what we *won't* do is as
much of a privacy promise as what we *do*.

- **We will not run behavioural notifications.** Tides will never send
  you "you haven't logged today", "don't lose your streak", "your
  friends are journaling", or any message designed to pull you back
  into the app. There are only **four** notifications Tides can ever send
  you — we name every one of them here on purpose, so this list can't
  quietly grow a fifth. Three follow the sky or the app rather than you:
  the moon entering a new phase, the moon moving into a new zodiac sign
  (which happens every two to three days, and is the most frequent of the
  three), and something new appearing in Echoes. The fourth is a **daily reminder
  with an hour you choose** — it is not an environmental event, and we do
  not describe it as one; it is a standing invitation, arriving at the
  time you set, rather than a message we time against your behaviour. When you start out in Tides, notifications are offered to you once, at the end of the page of a newly saved day: three of them, each with its own line explaining what it does, and only the daily reminder starts switched on; you can turn any of them off right there, or tap **Not now** and turn nothing on at all — and you can change any of them, individually, in Settings, at any
  time afterward (**Section 3.9** describes this in full, including that the moon-sign notice is offered only in Settings, that the moon-phase and
  new-in-Echoes notices share a limit of two a week and never fall on the same
  day, that none of the four
  actually fires unless you also grant the device's own notification
  permission, and that this only applies going forward, to new accounts —
  nothing about an existing account's settings was touched).
  None of the four will ever mention Tides+, a price, or anything
  promotional: the moment a notification tries to sell you something, it
  has stopped being one of these four, and this policy would have to
  change before it could ship. The daily reminder's wording never changes
  with what you have or have not written: it always opens *"How does
  today feel?"*, and goes on either with a plain invitation — *"A quiet
  moment to notice, whenever you're ready."* — or with a line about that
  day's sky. What it will never do is comment on your absence. And if you
  have already written an entry that day, that day's reminder is quietly
  cancelled instead of sent. That is the only way your journaling affects
  a notification: it can call one off, never call one up. This is locked
  in the product philosophy, not a policy choice we could reverse
  without rewriting the app.
- **We will not gamify your entries.** No streaks, no badges, no
  completion bars, no levelling, no leaderboards, no comparisons to
  other users.
- **Tides has no social features, and nothing leaves your account without
  you choosing it.** There is no public profile. There is no follow
  list, no friends list, and nothing about your entries — and nothing
  that could identify your account — is visible to anyone else who uses
  Tides. Tides does let you send one
  thing outward, if you choose to: a weekly horoscope card, generated on
  your device and shared through your device's own share screen, described
  fully in **Section 3.13**. That card carries none of your own writing,
  your name, your birth data, your location, or your mood — it is built
  only from the horoscope text you can already see in the app, and it
  goes nowhere unless you tap share and pick a destination yourself.
  There is one place where Tides speaks about more than one person, and we
  name it here so the sentence above keeps its meaning: the app can tell you
  what the sky is doing where Tides' users are — *"most of Tides is under a
  clear sky"*, and nothing more specific than that. Your saved place is
  counted into that sentence along with everyone else's. Nobody is shown a
  count, a place, a map or a person; the sentence is identical for every
  reader, and it is the same whether you have ever written an entry or not.
  **Section 3.4** describes how it is built and how to be left out of it.
  Nothing you wrote is part of it, and
  **there is still no way for another user to see what you wrote.**
- **We will not introduce ads or paid placement in journaling content.**
  Tides has a paid tier — **Tides+**, an auto-renewing subscription
  purchased through the App Store or Google Play (**Section 3.11**).
  It is switched off at the moment (**Section 3.11-bis**), and there are no
  ads on either tier. It would be neater to say that paying changes only
  what you can see and nothing about what we collect, and until version 1.8
  we did say that. It is not accurate, and it never was. The Tides+ depth
  includes a short record of what each entry was about (**Section 3.7-bis**)
  and until version 1.10 a digest built from that record travelled with your
  daily reading (**Section 6.4**), so having the depth does change what we
  keep — and did change what was sent to OpenAI. What paying has never
  changed is **who receives your data** — no advertiser, no broker, no new
  company, no new country — and that is the commitment this bullet is
  making. There never will be paid placement inside your entries.
- **We will not send you marketing email, and we will not let this list grow
  quietly.** Until version 1.9 of this policy Tides sent no email at all, and
  that fact carried a promise inside it: an address on your account was a
  name for it, not a way for us to reach you. Tides can now reach you, so the
  promise has to be made out loud instead of inherited from an accident of how
  the app was built. There are **three** messages Tides can send you, all
  named in **Section 3.1**: a code to confirm your address, a code to set a
  new password, and a note telling you an account on your address already
  exists, when somebody tries to make a second one. Every one of them answers
  something that happened in the app seconds earlier. We will not send you a
  welcome message, a newsletter, a digest of your entries, a summary of your
  month, a note about a feature, a price, an offer, a survey, or a message
  timed against whether you have written lately. **Email is not a fifth
  notification**: the four in the bullet above are the only things Tides sends
  you unprompted, and putting one of them in an inbox instead of on a lock
  screen would not make it a different thing. If this list ever has to grow,
  this document changes first, and you see a notice in the app before it does.
- **We will not train AI models on your entries.** OpenAI's API policy
  (as of the last-updated date of this document) is that API inputs
  are not used to train its models, and we rely on that policy. We will
  not provide your entries to any third party for model training.
  If OpenAI's policy changes, we will either change provider or update
  this document and notify you before the change takes effect.

- **We will not score you.** The six optional questions in **Section
  3.2-bis** produce no number about you. We will not total your answers,
  average them, weight them, or measure them against a threshold — not to
  show you, and not internally. There is no wellbeing level, no band, no
  category and no trend line. The one number that exists is a count of how
  many of the six you answered rather than passed, which cannot depend on
  which options you chose; **Section 3.2-bis** sets it out in full. We will
  not use your answers to decide anything, to gate anything, to change what
  Tides offers you, or to trigger any message. We will not send them to
  OpenAI or to any other AI provider, and we will not put them in a
  notification: the four notifications named above remain the only four Tides
  can send. We will not compare your answers with anyone else's, and no other
  person will ever see them. **These questions are ours, not an adaptation of
  any published clinical or research instrument**, and we make no claim that
  they measure anything.

The word "never" in this section is used carefully. It means: *we will
not do this in any version of Tides without first updating this policy,
asking you in the app to accept the change, and giving you a chance to
delete your account before the change takes effect for you* (**Section
12**).

---

## 5. How long we keep your data

In short: until you delete your account.

There is one other way your account ends, new in version 1.12. If you
choose **Not now** on a new version of the Terms of Use and this policy, and
do not accept it within 30 days, we delete your account at the end of those
30 days, exactly as if you had used **Delete account** (**Section 2-bis**).
Wherever this policy says *"until you delete your account"*, that deletion
counts too.

In detail:

- **Account, journal entries, location, weather snapshots, sky context,
  insights** — kept while your account is active. Removed within 30 days
  of an account-deletion request. The 30-day window is the operational maximum; in practice the deletion runs immediately on the database.
- **A recording made with Speak (Section 3.2-quinquies)** — Tides does not
  store or log it on its servers. Our server holds it in memory only while it
  is being written out; any temporary file is deleted at once. The app tries to
  delete it on your phone after success, cancellation, leaving the screen or a
  final failure, and after a retryable failure keeps it for one further
  attempt; if deletion fails or the app closes first, the file may remain in
  the app's private storage until removed. OpenAI's published retention table
  lists no abuse-monitoring or application-state retention for the
  transcription endpoint (**Section 6.4**). The returned words stay in our
  server's memory for up to ten minutes from the start of the request. They are kept
  as an entry only if you save it.
- **The daily speaking count (Section 3.2-quinquies)** — a number of seconds against your account and a date, the time that row last changed, and, while a recording is being written out, the time our server accepted it; deleted within two days of that date, and with your account if that comes first. A short record of each recording our server accepts to send to OpenAI, without your account identifier (day, seconds reserved, accepted time and, when the accounting finishes, finished time), is deleted by the same two-day rule, but not with your account.
- **The memory record kept of each entry (Section 3.7-bis)** — kept for as
  long as the entry it was drawn from. It is bound to that entry rather than
  to any subscription: the record is deleted when the entry is deleted, and
  every record goes when you delete your account. **Losing the Tides+ depth would not delete the
  records already written** — it would only stop new ones being written. If
  you want the existing ones gone without closing your account, write to
  `hello@example.com` and we will delete them; there is no button for
  it in the app. The one or two bookkeeping rows recording that a pass was
  queued over your older entries (**Section 3.7-bis**) hold no content of
  yours and are removed with your account.
- **Labels, thread choices and replies (Section 3.7-quater)** — kept for as long
  as the entry they belong to, and removed with it and with your account. A
  removed label keeps its record, marked removed, for as long as the entry. A
  name stays on your account's list until you delete your account or ask us to
  remove it. A kept thread stops being shown on Today after fourteen days; that
  does not delete its record. Replies are stored with the entry. If you want
  any of them gone without closing your account, write to
  `hello@example.com` and we will delete them; there is no button for it in
  the app. Turning **AI readings** off deletes none of it.
- **What Tides noticed (Section 3.7-ter)** — a conclusion is kept while it
  holds; one that has closed is deleted once 180 days have passed since it
  closed; one you set aside stays in *Set aside* until you restore it; your
  answers are kept as long as the conclusion they answer; and the note of
  which sentence was shown to you on **Echoes** is deleted after 180 days.
  Those 180-day deletions run the next time Tides updates or loads what it
  noticed for you. **Switching the feature off erases all of it at once**,
  and so does deleting your account. The record of when you switched it on and off, and the
  date Tides showed you its introduction, are kept with your account and
  removed with it.
- **The record of the Terms of Use and this policy you accepted (Section
  2-bis)** — the version, when you accepted it, and the date you chose **Not
  now** if you did. Kept for as long as your account exists, and removed with
  it.
- **Birth data, the natal chart derived from it, and the natal-story text
  generated from that chart** — kept while your account is active, unless
  you remove them yourself first. **Settings → Birth data → Remove birth
  details** clears all three immediately (**Section 3.3**). Turning the **Astrology**
  switch off does not remove any of them — it only stops the app from
  reading them; see **Section 3.3** for that distinction. Either way,
  none of it outlives an account deletion.
- **Notification settings** — kept on your device only, never on our
  server (**Section 3.9**). They last until you change them, or until you sign out or delete your account from the app, which clear them on that phone (**Section 3.9**). A request to us cannot reach them, because we never held them.
- **A few small things on your device, never on our server** — the short list
  of at most eight recent place names described in **Section 3.4**; the
  widget's copy of today's mood and the coming days' moon text described in
  **Section 3.2**; unsaved words of an entry, kept on your phone in the
  four ways **Section 3.2** describes and erased when you save or delete them,
  sign out or delete your account from the app, or, in the last two ways,
  carried on until you do; the unsaved words of a conflicting dream, kept in a
  store of their own under the same terms (**Section 3.2**); and, if you signed in with Apple, your Apple
  identifier and (briefly) the name Apple gave once, both described in
  **Section 3.1**.
  The place list is replaced as you move; every one of them is cleared when
  you sign out, and all of them disappear when you uninstall Tides. As with
  your notification settings, a deletion you ask us for cannot reach them,
  because we never held them; deleting your account from the app on that phone
  clears them there, together with the rest of the local session. Single-word markers in secure storage — that the Echoes astrology card and the dream introduction were shown, and the three that belong to the notification invitation (that it could be offered, that it was shown, that a choice was made in it; **Section 3.9**) — are the exception to the sign-out clearing: signing out does not remove them. Uninstalling Android Tides normally does; on iPhone the markers, kept in the Keychain, can survive a reinstall.
- **Your answers to the optional questions (Section 3.2-bis)** — kept for
  as long as your account is active. Deleting your account removes them with everything else. If you
  want them gone on their own, write to us (**Section 8**) and we delete
  them: your permission was the only reason we were allowed to hold them at
  all, so we do not ask you for a reason, and we do not hide them instead.
- **The record of your decision about the optional questions (Section
  3.2-bis)** — three fields on your account: which of the two answers you
  gave, when, and which version of the permission wording you were shown.
  Kept for as long as your account exists, because it is what stops the offer
  being made to you again; deleting your account removes it with everything else. It rests on a legitimate interest
  rather than on your permission, so you can also object to it on its own
  (**Sections 3.2-bis and 7**).
- **Authentication sessions** — kept until you sign out, until the session
  expires, or until you delete your account (whichever comes first).
- **Your password, and what confirms your address** — the scrypt hash of your
  password and the two dates beside it (**Section 3.1**) are kept for as long
  as your account exists, and go with it. There are two ways they end earlier: setting a new
  password replaces the hash, and nothing of the old one is kept; and a
  **pending, unconfirmed** registration on an address that is then taken over
  by a Google or Apple sign-in is discarded at that moment, so the password
  that was waiting on it never becomes anything (**Section 3.1**).
- **The codes that confirm an address or reset a password** — minutes, not
  months. A used code is destroyed as it is used, a new one destroys the one
  before it, and an unused one stops working within minutes and is removed
  within a day of that. **Section 3.8-bis** sets out the whole rule.
- **An address that was typed into the sign-up screen and never confirmed** —
  and this one is a limit we would rather disclose than round off. Creating an
  account with an email address writes the account row before the code is
  confirmed, so the address sits in our database from the moment it is typed.
  **We have no automatic purge of those unconfirmed rows yet**, which means an
  address typed in and abandoned — by you, or by somebody typing an address
  that was not theirs — is held until we remove it. Nothing is ever sent to it
  beyond the one confirmation code, nothing is built on it, and no journal
  exists under it. If an address of yours is sitting there and you want it
  gone, write to `hello@example.com` and we will delete it; and we are
  building the purge, at which point this item will say a period rather than a
  request.
- **The Apple revocation token, if you signed in with Apple** — kept for as
  long as your account exists, because that is the only moment it can be
  obtained and the only moment it will be needed (**Section 3.1**). Its
  retention has a shape none of the others has: at deletion it is *used*
  once, to tell Apple to revoke Tides' authorization, and then destroyed
  with the row in the same operation. If that call to Apple fails, the
  deletion still completes and the token is still destroyed — so the call
  cannot be retried afterwards, and the failure is recorded in our server
  log against your account identifier.
- **Subscription records (Tides+)** — the entitlement flag, the
  subscription event ledger, and the preview ledger (**Section 3.11**) are
  kept while your account is active and removed with the account. The store you bought through — Apple or Google —
  retains its own record of your purchases independently of Tides, under its
  own policies; RevenueCat retains its copy of the purchase history under
  its own policy (**Section 6.6**).
- **The room's sky (Section 3.4)** — nothing is retained. The one sentence
  our server works out about the sky over Tides lives in the server's working
  memory for at most thirty minutes and is then recomputed or discarded; there
  is no history of it and no record of what it was on any past day, and it is
  never written to the database. The single thing that is stored is the marker
  recording that you asked to be left out of the count — it exists only if you
  asked for it, and it is removed with your account.
- **The weekly sky illustration (Section 3.6-bis)** — one picture a week, with its description, kept against the week's date and not against any account. Deleting your account does not remove it, because it holds nothing about you. We have not set a time after which they are deleted.
- **Crash reports and performance measurements (Sentry)** — kept for
  Sentry's default retention on the free tier we are on, currently 90 days,
  then rotated out automatically. Neither kind contains account identifiers,
  so they are not tied to you after the fact.


---

## 6. Who else processes your data (sub-processors)

This section names everyone outside Tides who receives your data, and says
for each one what it does with it.

Most of them are **sub-processors** in the strict sense: parties that process
your data on our behalf, on our instructions, only for the purpose named, and
only as far as that purpose requires. **Railway (6.2)**, **Sentry (6.3)**,
**OpenAI (6.4)**, **RevenueCat (6.6)** and **Resend (6.6-bis)** are those.

Four entries are not sub-processors, and this section keeps them anyway,
because a reader looking for *who receives my data* looks here and not in a
footnote:

- **The two sign-in providers, 6.1 and 6.1-bis.** Google and Apple
  authenticate you under the relationship each already has with you. We give
  them no instructions, we cannot tell either what to do with the fact that
  you signed in, and we hold no data processing agreement with either for
  it. On the better reading they act as **controllers in their own right**
  for the authentication step, and as **recipients** of the fact that you
  used it to reach Tides. We are the controller of everything we store
  afterwards (**Section 3.1**).
- **Open-Meteo, 6.5**, which we use with no account, no key, and no contract
  of any kind.
- **The two geocoding recipients, 6.7**, where the request is made by your
  phone's own operating system rather than by us.

**A correction, made openly.** Earlier versions of this policy called Google
Sign-In a sub-processor. That was the more comfortable word and the less
accurate one: it asserted a contractual relationship we do not have, which is
precisely the reason **Section 6.7** already refuses the same word for
geocoding. Adding Apple as a second sign-in provider made the inconsistency
impossible to leave standing — two identical relationships cannot wear
different labels in adjacent subsections — so we have corrected the
description rather than repeat it. **Nothing about what Google receives has
changed.** Only the name we give the relationship, and it is the name that
claims less on your behalf.

### 6.1 Google LLC (Google Sign-In)

- **Function.** Authenticates you, on Android and on iPhone. We receive your
  email, name, and a Google account identifier when you sign in. We do not
  receive your Google password, and we receive nothing else from your Google
  account.
- **What Google is, in this step.** A **recipient**, and a controller in its
  own right for the authentication it performs — not a sub-processor of
  ours, for the reasons given at the top of this section.
- **Location of processing.** United States.
- **Transfer mechanism.** Google LLC is certified under the
  **EU–US Data Privacy Framework** as of 2023. That adequacy decision is the
  basis on which EU personal data reaches Google here, and it does that work
  whether Google is characterised as a processor or as a controller in its
  own right.
- **Their privacy policy.** [policies.google.com/privacy](https://policies.google.com/privacy)

### 6.1-bis Apple Inc. (Sign in with Apple)

- **Function.** Authenticates you on iPhone, if you choose Apple rather than
  Google. The authentication itself happens between you and Apple, on your
  device; Apple then hands the app a signed token, which our server checks.
  We receive an Apple account identifier, an email address (your own, or a
  private relay address if you chose **Hide My Email**), and your name at the
  first authorization only. **Section 3.1** sets out each of these in full,
  along with the revocation token we hold and why.
- **What we send to Apple, and when.** Three things, all from our server, and
  nothing at all from your journal. At each sign-in we fetch **Apple's public
  signing keys** to check the token's signature — that request carries nothing
  about you. At your first sign-in we send the one-time **authorization code**
  back to Apple, to exchange it for the revocation token. When you delete your
  account we send that **revocation token** back to Apple, to end Tides'
  authorization. The last two identify, to Apple, an Apple account Apple
  already knows. Your entries, your mood, your birth data and your location
  are never sent to Apple by us, in any of the three.
- **What Apple is, in this step.** A **recipient**, and a controller in its
  own right for the authentication it performs — not a sub-processor of ours.
  We hold no data processing agreement with Apple covering Sign in with
  Apple; the terms that govern our relationship with Apple are the ones under
  which Tides is distributed, and they do not appoint Apple as our processor.
  We cannot instruct Apple about this data, cannot audit it, and cannot
  require its deletion. What we can do is tell you it happens, and what is in
  it.
- **Location of processing.** United States (Apple Inc.). Apple also runs
  infrastructure inside the EU; which of it answers a given request is not
  something we can see.
- **Transfer mechanism.** **We cannot offer one, and we will not imply
  otherwise.** We hold no Standard Contractual Clauses with Apple for
  sign-in, and we have not independently confirmed whether Apple Inc. is a
  certified participant in the EU–US Data Privacy Framework — so we assert
  no framework here, exactly as we assert none for Apple in **Section 6.7**.
  **Section 11** states the position and what you can do about it.
- **Their privacy policy.** [apple.com/legal/privacy](https://www.apple.com/legal/privacy)

### 6.2 Railway Corp (server + database hosting)

- **Function.** Hosts the Fastify API server and the Postgres database
  that stores your account, your entries, and everything else listed in
  **Section 3**.
- **Location of processing.** United States (`us-west2`, California), as verified from the current production deployment manifest.
- **Transfer mechanism.** This is a transfer outside the EEA. We have not verified an executed Standard Contractual Clauses arrangement or a Brazil Article 33 mechanism for this Railway deployment, and do not claim one here. Encryption in transit and at rest and restricted console access reduce exposure but do not replace a transfer mechanism.
- **Their privacy policy.** [railway.com/legal/privacy](https://railway.com/legal/privacy)

### 6.3 Functional Software, Inc. ("Sentry")

- **Function.** Two things, both anonymous: crash and error reporting, and
  sampled performance measurement (how long the app's requests take, keeping
  roughly one measurement in five). See **Section 3.10** for exactly what
  each carries — including the request URLs in a crash report's breadcrumb
  trail — and what neither carries. No user identifier, no IP address, no
  request or response body, and nothing you wrote is sent to Sentry.
- **Location of processing.** European Union (Frankfurt). The DSN points
  at `o*.ingest.de.sentry.io`.
- **Transfer mechanism.** None required — processing stays in the EU.
- **Their privacy policy.** [sentry.io/privacy](https://sentry.io/privacy)

### 6.4 OpenAI API

- **Function.** OpenAI’s language models write your daily reading and weekly letter, extract each entry’s short record and labels, and answer replies beneath your reading. The daily reading may offer one tentative interpretation of a relationship or uncertainty in your own words, from today or earlier days; you decide whether it fits. Further calls check candidate answers against your own words. OpenAI also runs the safety check described in **Section 6.4-bis**. When you choose to speak an entry, its speech-to-text service writes out the recording (**Section 3.2-quinquies**). On Android, its language models write your weekly horoscope and natal story. Its image service creates one shared weekly night-sky illustration from the sky alone, without personal data; the Android app displays it (**Section 3.6-bis**). We may change which OpenAI model performs a task under the same API terms, with the data, purposes and safeguards described here. Changes to the provider, data sent or purposes require updated disclosures and the notice described in **Section 12**. Those are several different calls and they do not send the same
  thing, so each is listed separately below rather than summarised into one
  sentence. Across all of them, we do not attach five things as fields of their
  own: your **name**, your **email address**, your **Google or Apple account
  identifier**, your **location coordinates**, and your **birth date, time,
  and place**. Values *derived* from your location and your birth data do
  cross — a temperature, how long before or after sunset you wrote, a sign
  name, a house theme — but the coordinates and the birth details themselves
  are not sent as such. Anything you write yourself, or that a passage or a
  reading we supply repeats from your earlier writing, can still contain a
  name, an address, a place or any other detail, and goes to OpenAI as it is.

  - **Your daily reading.** The weekday and the local time at which you
    wrote, and how long before or after sunrise or sunset that was; the mood
    word you picked, in quotation marks, and how strongly it applied, as a
    phrase and a number (`felt a lot (4 of 5)`); and what you wrote,
    verbatim. Where we have it we add the weather that was measured around
    you, in words rather than figures — what the sky was doing, the
    temperature and, where it differs, what it felt like, the wind where it was
    strong, whether the pressure was rising or falling against your previous
    entry — and the phase of the moon, with **no city name and no
    coordinate**. We add a word for how much you wrote (short, medium or long),
    which our server works out from its length. And, **where an earlier entry
    of yours from the previous sixty days shares a subject with today's, up
    to two short passages from earlier entries**: each made of up to four
    sentences of the entry, about four hundred characters in all, word for
    word; a long sentence can be left out, so the sentences chosen need not be
    consecutive. Each is marked only by a letter and a rough *when* in words
    (*about two weeks ago*), never a calendar date. Our server selects and ranks candidate passages using the keywords and open-thread labels of your records (**Section 3.7-bis**), and the identities and words of theme, person and place labels on your entries (**Section 3.7-quater**), compared with today's. This does not establish that two entries concern the same matter; the model is asked to decide that. An
    entry the safety check flagged is never picked. A passage is taken from the entry's text as it stands now; the AI setting in force when you wrote or edited it is not checked, so words written or edited while AI readings were off can be offered. The call also carries fixed
    instructions that specify the language the reading is written in, taken from
    your account's language setting, and, where it applies, instructions that
    match the reading style you chose in **Settings → Reading**. The reading can
    quote one sentence of them back to you, and Tides then shows it exactly as
    you wrote it, from your own entry (**Section 3.7**). If you started this
    entry from a thread you kept (**Section 3.7-quater**), that thread's label,
    two to six words, goes too, with a rough indication of when you kept it. A passage from that thread's source entry can be offered even when it is older than sixty days. Up to six names of theme, person and place labels drawn from today's entry also go; their technical identifiers do not. And so that the reading does not open, title or
    ask the way your last ones did, **the titles, the opening words and the
    questions of up to your six most recent readings from the previous thirty
    days** go: text we wrote for you, which can repeat words of yours. Until
    version 1.14 the reading carried instead a one-line comparison with your
    previous entry (how many days ago, how much warmer or colder, whether the
    sky changed, how much earlier or later the sun set) and the facts from your
    own earlier entries described under *Beside your entry* below; it no longer
    does. The short line of sky context drawn from your chart and the day's
    transits — a life area, a sign quality, a moon-phase tone — went here in
    earlier versions when astrology was on, and does not go with a written
    reading. Until version 1.10 the calendar date went, the weather went as
    figures and a numeric weather code, and the intensity went as a mood
    adjective (`heavy (4)`); **Section 12** says so.
  - **Your daily reading when you leave the entry text empty.** On Android only, the sky-context words may include derived astrology when that setting is on. The mood
    word and how strongly it applied, the weekday, the local time and its
    distance from sunrise or sunset, the weather in the same words, the
    phase of the moon, and the same sky-context words where there are any.
    No entry text is sent, because there is none. From version 1.14 the titles of
    up to your six most recent readings of this kind (those written without
    words) go too, so that the new one does not repeat them. Neither a
    comparison with your previous entry nor facts or passages from your earlier
    entries go on this path.
  - **Your weekly letter (Android and iPhone).** The Monday-to-Sunday dates, how many of the
    seven days carry an entry, and then each of those entries: its date, its
    intensity, its mood word, **its entry text, as written but shortened with an ellipsis where needed to fit a shared 3,500-character limit for the week**, its
    weather figures and its sky-context line. A week of what you wrote goes
    in one call. It is written for every account that has AI readings on, on
    either phone, and from the entries of the week that already have a daily reading. An entry you edit while AI readings are off keeps its reading, so a later weekly letter can include words edited while they were off. Where astrology
    is on for the account (it can only be set up on Android), the sky-context
    line carries derived astrology words, and iPhone then does not show that letter; the call is made all the same. Until version 1.14 this item said
    Android only, which described where the letter was shown, not where it was written; **Section 12** says so.
  - **Beside your entry — facts from your own earlier entries (readings
    written before version 1.14).** From version 1.14 a daily reading no longer
    carries this line and the facts are not worked out for new readings; the rest
    of this bullet describes what went with readings written before, and what is
    kept of them. At most three, each a plain fact worked out on our server from entries you
    already saved, sent as one line: when you last chose the same mood word,
    as a number of days ago, and whether that was also an evening, or also a
    day of rain; whether your last three entries were felt more or less
    strongly than this one; and a subject that has come up in three or more
    of this month's entries, named by the short English keyword the record described in **Section
    3.7-bis** holds for it, and only where that same word appears both in
    what you wrote today and in those entries. The line is built fresh each time from
    your previous sixty days. We do not keep the line as it was sent, but
    **the facts in it are kept** with the reading they were written for, as
    part of the context stored with it (**Section 3.7**) — also when the
    model could not be reached and your reading came from our canned
    fallback instead — and they are in your data export. They are kept as
    long as that reading is: until you delete your account, or until you
    ask us to delete the entry (**Section 8**). Until version 1.11.1 this
    paragraph said the line was not kept, which left out the facts in it,
    and **Section 12** says so. It never counts anything
    against you: no streak, no run of days, no tally of the days you did not
    write, and no line that says you have not. Until version 1.10 a digest
    went here instead — whether your week read heavier, lighter or even; up
    to three recurring subjects as short English keywords; and up to two
    unfinished things in your words. **It no longer goes.** The record it
    was built from is still kept, for the reasons in **Section 3.7-bis**.
  - **The note that becomes the memory record, and the labels — every account
    with AI readings on (Section 3.11-bis).** To produce the record
    described in **Section 3.7-bis** and the labels described in **Section
    3.7-quater**, one entry's mood word, how strongly it applied and entry text, verbatim, are sent to OpenAI in **a call of their own**,
    separate from the one that writes your daily reading, together with your
    account's language setting where it is one we support, and are read back
    as a small structured note that is never shown to you as it stands;
    **Sections 3.7-bis and 3.7-quater** describe what we keep of what comes
    back. After a successful AI reading for an entry **without writing**, a
    call of the same kind can produce that entry's mood signal; it receives the
    mood word you chose, how strongly it applied, the language setting and an
    indication that no entry text was written; that call carries neither the line of names nor the request for labels described next. For an entry with writing, since version 1.14 the call also carries **one line of names**: at
    most the forty person and place names you used most recently in earlier
    entries, in the form you wrote them (*Marta; mi hermana; la oficina*), so
    that the same person or place is recognised under the same name. The line
    holds only names with at least one mention that you have not removed, whose
    words are still in your entry, on an entry the safety check did not flag; a
    name beyond the forty most recent is left out as well. The call asks for the labels with their
    word-for-word fragments, up to three themes, four people and three places.
    This runs **once for each new entry that has writing**, on every account
    where AI readings are on, whichever version of the app wrote the entry.
    It also runs once as a batch of up to 40 entries from your previous 60
    days, but only at two moments: when an account subscribes to Tides+, and
    once when a brand-new account is created, where the batch finds nothing
    because nothing has been written yet. **No account that already existed on
    6 September 2026 has had that batch run over its archive, and while Tides+
    is switched off none can** — with one exception: **a single pass, once,
    shortly after version 1.14 is published, over the written entries of the
    previous ninety days that already have a record, for accounts that wrote in the five days before the run** (**Section 3.7-bis**).
    Until version 1.8 this bullet said the batch also ran "when you sign in and
    that batch has not yet run", which said more than what happens; **Section
    12** says so.
  - **The answer to a reply you write (version 1.14).** Only the first of the
    up to two replies on an entry is given a generated answer by OpenAI. What
    goes: **your entry, verbatim; the reading you were shown on it (its
    paragraphs and its question, if it had one); your reply, verbatim;** and the
    language the entry was written in, with fixed instructions and three
    examples that are ours. No mood word, no weather, no earlier entry, no label
    and no field with your name; what you wrote in the entry, the reading or the
    reply goes as it is. What comes back is one or two short sentences giving
    back what you said, with no question. The second reply is answered by a
    fixed line, the same for everyone in each language, and no model is asked
    to write that answer; but **both replies go to OpenAI's safety check**
    (**Section 6.4-bis**), and the safety check is the only thing the second
    reply is sent for. It is offered only while AI readings
    are on and only on an entry the check did not flag. If OpenAI cannot be
    reached, or too many replies are being answered at once, the first answer
    is also the fixed line. A reply is not used to make a record or a label and nothing is learned from it. **Before the first answer is shown, a further call to OpenAI checks it against your own words.** It receives your entry, your reply, the answer and the language, and the question from the reading if it had one, with fixed instructions and examples of our own — nothing else from the reading, no mood word, no weather, no earlier entry and no label. An answer the check finds unsupported is written again, once, so one answer can mean up to two writing calls and up to two checking calls. If the check cannot be completed, our own rule-based checks decide instead, and if no answer passes, the fixed line is used. Nothing from the checking call is kept with your entry.

  - **Your weekly horoscope and your natal story (Android only).** Sign names, planet and
    angle names, aspect names and orbs, computed from your chart and from
    the week's sky. No entry, no mood word, no entry text — and not your
    birth date, time, or place, only the sky positions worked out from them.
  - **The weekly sky illustration (Android; no personal data about you).** Once a week, a written description built from the date and the positions of the sky, with two of our own illustrations as style references, goes to OpenAI's image service; the finished picture then goes, alone, to an OpenAI model that checks it. Neither call carries anything from any account, and both are made whether or not you have AI readings on, because nothing about you is in them. **Section 3.6-bis** sets it out.
  - **A spoken entry (version 1.16).** Only when you press Speak, with AI
    readings on: **the recording
    you just made** (an audio file of up to five minutes, in the m4a format) and
    a hint of the language you use (English, Spanish or Portuguese). Nothing
    else: no name, email address, account identifier, coordinates or birth
    details, and no text. What comes back is the words. The model is, today,
    OpenAI's `gpt-transcribe`, and we may change it under the terms at the top
    of this section. **If you write instead of speaking, none of this happens and
    nothing is sent to OpenAI by the speaking.** Once you save the
    entry, the words are an ordinary entry and are treated like any text you
    type: the calls listed above apply to them if AI readings are on.
    **Section 3.2-quinquies** says how long each party keeps the recording.
  - **The safety check.** What you write, or a reply you write beneath a
    reading, and nothing else. See **Section 6.4-bis**.

  Until version 1.5.1, this bullet said the entry text was the only
  thing we send, and named your mood word, your intensity and your sky
  context among the things we do not. That was wrong, and **Section 12**
  says for how long.
- **Location of processing.** United States.
- **Transfer mechanism.** OpenAI’s published Services Agreement incorporates its Data Processing Addendum, including EU Standard Contractual Clauses for restricted transfers. The published DPA names OpenAI Ireland Ltd. as the contracting party for EEA customers; processing of these API requests can occur in the United States. We have not verified a completed transfer impact assessment in our release records and do not claim one here. We minimise the fields sent and use encryption in transit, but free text can identify its writer. The separate legal basis for Brazilian international transfers remains under internal review (Section 7.1).
- **What OpenAI does with this data.** Per OpenAI's API platform terms
  (as of the last-updated date of this document), API inputs and outputs
  are *not* used to train OpenAI's models. **For the text calls described
  above (language models and image generation),** OpenAI may
  retain API request and response data for up to **30 days for abuse
  monitoring** before deletion. We do **not** enable longer retention, we do
  **not** opt in to model training, and we do **not** enable organisation-side
  logging of API calls. We do not have a Zero Data Retention (ZDR) arrangement
  with OpenAI; for those text calls the 30-day abuse-monitoring window
  therefore applies to our traffic. **The speech-to-text endpoint used for a
  spoken entry is different:** OpenAI's published retention table lists no
  abuse-monitoring retention and no application-state retention for it
  (**Section 3.2-quinquies**). The same table lists no abuse-monitoring or application-state retention for `/v1/moderations`, the safety check (**Section 6.4-bis**). We rely on this policy. If OpenAI's policy
  changes in a way that would meaningfully affect this disclosure, we will
  either change provider or update this policy and notify you before the
  change takes effect.
- **Their privacy policy.** [openai.com/policies/privacy-policy](https://openai.com/policies/privacy-policy)

**If you do not want what you write processed by OpenAI**, you have two
controls. (A recording made with Speak is also sent to OpenAI; **Section 3.2-quinquies** says how to avoid that.) First — and this is the cleaner one — you can turn off AI
readings entirely using the **AI readings** toggle in **Settings**,
under **Your data**. On Android, AI readings are on for a new account unless switched off. On iPhone, you choose at first use before entering the journal. Turning the toggle off
stops the reading, the record and labels, the answers to replies and the
safety check described in **Section 6.4-bis** going forward, and from that point nothing
you write is sent to OpenAI. It does not affect processing that already took place, and a call already under way when you switch it off is not cancelled. Second, as a per-entry measure, you can leave the text field empty for any entry you do not want sent. We are aware the
empty-field route is not a fine-grained control; the Settings toggle is the
primary mechanism.

### 6.4-bis Safety screening of what you write

**In plain language.** A journal where people write down how they feel is,
occasionally, a place where someone in real distress writes that down. We
would rather notice that and put a phone number in front of you than look
away. So, when AI readings are on, Tides runs one narrow safety check
over the entry text you write, and over each reply you write beneath a
reading — looking only for signs that you may be
thinking about harming yourself — and, if it sees those signs, shows you a
quiet card with a way to reach a real human who can help. No person at
Tides reads what you write. The check keeps a single yes/no note on the
entry — nothing else — so the app can offer support resources and so that
entry is never brought back to you later as a memory. You can turn AI
readings off at any time in Settings, which turns this check off too.

**How the check works.** When AI readings are on, your
entry text is already being sent to **OpenAI** to generate your daily
insight (**Section 6.4**). In the same step, that same entry text is
passed to **OpenAI's `/v1/moderations` safety endpoint** to read it for
indications of self-harm. **For an entry, the safety check adds no new data transfer:**
the only thing sent to OpenAI is the entry text — a subset of what
the insight call already sends — and nothing else (no name, email, account
identifier, birth data, or location). There is no separate on-device
pre-filter and no second, conditional transfer; the moderation read happens
on the text that was already going to OpenAI for the insight.

**Replies.** From version 1.14 you can write a reply beneath your reading
(**Section 3.7-quater**). Every reply is sent to the safety endpoint, on its
own and before anything else is done with it; nothing but the reply's text
goes. If the check flags it, no answer is written for it, neither by OpenAI nor
as the fixed line; the reply stays with its entry, marked with the single
yes/no value; the same support card is shown; and no further reply is accepted
on that entry. The flag on a reply is not put on the entry, does not change
what is done with the entry, and is used for nothing else. Like the entry's
flag, it is in your export.

**When the check cannot finish.** If the check cannot be completed — no
connection, a timeout, the service refusing the request — a new entry or a
reply ordinarily goes on without a positive safety finding: its stored flag is
false, and that does not tell an unsuccessful check from a negative result.
When you edit an existing entry, an unsuccessful check leaves its previous
safety flag as it was. It is a best-effort check, not a guarantee that someone in
distress is always noticed. Until version 1.14 this section did not say so.

**What we do with the result.** The moderation check returns a yes/no
signal and category scores. If it indicates a risk of self-harm, the app
shows you a calm in-app card pointing you to **[findahelpline.com](https://findahelpline.com)**
— a location-aware finder that lists free, confidential helplines in your
own country and language — and inviting you to reach your local emergency
services yourself if you are in immediate danger, instead of the AI insight
for that entry.

**We store the yes/no result — and only that — on the entry.** The flag
(`safetyFlag`) is a single true/false value written to the `MoodEntry` row.
The category scores are **never** stored. The stored flag is used for
exactly two purposes:

1. To show you the support-resources card described above.
2. To **permanently exclude that entry from resurfacing** — a flagged entry
   is never brought back to you by the anniversary or sky-echo features.
   A difficult moment should be yours to revisit, never something the app
   springs on you.

It is used for nothing else: not for ads, not for profiling, not to gate or
change any functionality, and it is never shared with anyone. The flag is
not a diagnosis and is not always accurate — the check is a probabilistic
automated classifier, and it can be wrong in both directions. **If you
believe an entry was flagged in error, write to `hello@example.com`
("Privacy request" in the subject line) and we will clear the flag** — this
is your right to rectification under Article 16 GDPR.

**We do not display a hardcoded emergency number.** An earlier version of
this card named a specific emergency number based on your app language
(for example, 112 or 192). We have **removed** that. Tides is used across many
countries, where the correct emergency number differs and cannot be reliably
worked out from your app language alone — your language is not your location.
Rather than risk showing you a number that is wrong for where you are, the
card relies on the location-aware findahelpline.com finder (which adapts to
your country) and asks you to reach your own local emergency services. As
stated below and in the Terms of Use, **Tides is not a crisis service and
cannot contact emergency services, a helpline, or anyone else on your
behalf.**

**The guarantees.** For the safety check:

- **No human at Tides ever sees what you write or the result.** The check
  is fully automated. There is no console, dashboard, or report of flags —
  no admin surface shows them.
- **Only the yes/no flag is stored — never the scores.** The single
  true/false `safetyFlag` on the entry is the whole of what we keep. The
  category scores and any other output of the moderation check are
  discarded and are never written anywhere.
- **The entry text and the check's result are never written to our server
  logs.**
- **It is never sent to Sentry** or any other telemetry. Our crash
  reporter (**Section 3.10**) does not receive it.
- **We do not aggregate it or build a profile from it.** We do not compile
  a record of who has been flagged, how often, or when; the flag lives only
  on its own entry, and we run no query, report, or analysis over it. It is
  never used for advertising, and it never gates or changes what Tides
  offers you.

This is **not** an automated decision with legal or similarly significant
effects on you under Article 22 GDPR. In **C-634/21 *SCHUFA* (7 Dec 2023)**
the Court of Justice held that Article 22 is engaged where an automated
value plays a *determining role* in a decision that produces legal effects
or similarly significantly affects the person (in that case, a credit score
that determined whether credit was granted). Here there is no such adverse
decision: a positive result denies you no service, terminates no contract,
restricts no use of Tides, and contacts no one. Its only three consequences
are showing you a supportive helpline card, skipping the AI insight for
that one entry, and quietly keeping that entry from resurfacing as a memory
— none is adverse, and none "similarly significantly affects" you in the
*SCHUFA* sense; the resurfacing exclusion withholds an optional memory
prompt, it does not remove your access to the entry itself, which remains
fully visible on your Journal timeline and in your export.
**Tides is not a crisis service and cannot contact emergency services on
your behalf** — see the Terms of Use, Section 2.

**Special-category data (Article 9 GDPR), and the condition we rely on.** Two
things are special-category here, not one: the entry text itself, and
the self-harm signal derived from it. Under the Court of Justice's broad
reading of "data concerning health" in **C-184/20 *OT* (1 Aug 2022)** and
**C-21/23 *Lindenapotheke* (4 Oct 2024)**, data from which information about
health can be *inferred* is Article 9 data — some likelihood rather than
certainty of the inference suffices, and our intention and the accuracy of
the inference are irrelevant to that classification. On that analysis, the
appropriate condition for this check is **Article 9(2)(a) GDPR — explicit
consent**, and since version 1.12 it is the one we rely on: the consent you
give when you accept the Terms of Use and this policy, which describe this
check (**Section 2-bis**).

On Android, AI readings and the linked safety check are on for a new account unless you switch them off. On iPhone, before any journal view or entry sync, Tides asks you to allow AI readings or continue without them. The app waits for that account choice to be saved before opening the journal. You can later change it in Settings. The iPhone prompt identifies OpenAI and the United States and explains what is shared. Until version 1.12 this paragraph said that we did not claim that this choice, or the Android opt-out, by itself established an Article 9(2) condition for special-category text or the derived safety flag, and that the condition remained unresolved in our internal review. Since version 1.12 the condition is the explicit consent described in **Section 2-bis**; the switch, on either phone, is how you withdraw it for what you write from then on. We do not rely on vital interests under Article 9(2)(c). Your entries remain in your journal when AI readings are off; new entry text is then not sent to OpenAI.

**Turning it off.** You can turn off AI readings — and with them this
safety check — at any time using the **AI readings** toggle in
**Settings**, under **Your data**. It takes effect immediately for new
entries. Flags already
stored on past entries are not removed by the toggle: they remain with
those entries until you delete your account, and you can ask us to clear
any of them at any time by email (the Article 16 route above). Turning the
toggle off does not make using Tides any harder and carries no penalty.
When it is off, no entry text is sent to OpenAI, the safety check does not
run, and Tides will not show you the helpline card based on what you write.

- **Function.** Detect, in the moment, indications of self-harm or suicidal
  crisis in the entry text you write or in a reply to a reading, so the app can
  offer a helpline. Screening an entry can flag its entry and keep that
  entry from resurfacing as a memory. Screening a reply can show the support
  card and stop further replies on that entry; it does not flag the entry or
  change whether it can resurface.
- **Provider.** OpenAI API (the `/v1/moderations` endpoint). For an entry, the text is read by the moderation endpoint as part of the same
  step as the call that generates the insight, and the check transfers no data
  beyond what the insight call already sends. A reply is sent to the endpoint
  on its own, and the second reply of an entry is sent to OpenAI for this check
  and for nothing else.
- **Location of processing.** United States.
- **Transfer mechanism (EU → US).** The OpenAI DPA described in Section 6.4 includes EU Standard Contractual Clauses. This safety call shares the same provider and transfer route as the daily reading. Its Article 9 condition is the explicit consent in **Section 2-bis**; the separate Brazil Article 33 question remains under internal review. We have not verified a completed transfer impact assessment in release records.
- **Transfer mechanism (Brazil → US, for PT-BR users).** Sending a
  Brazilian user's entry text to OpenAI in the United States is also an
  international transfer under **Articles 33–36 LGPD**. Since the ANPD
  grace period under **Resolução CD/ANPD nº 19/2024** ended on **23 August
  2025**, this transfer needs a valid mechanism: either the ANPD standard
  contractual clauses (*cláusulas-padrão*) incorporated into OpenAI's
  contract, or **specific and highlighted consent to the international
  transfer under Article 33, VIII LGPD**, given separately and expressly
  naming the transfer to the United States and its risks. Since version
  1.12, the processing of sensitive personal data itself rests on your
  consent under **Article 11, I LGPD**, given when you accept the Terms of
  Use and this policy (**Section 2-bis**). That acceptance is not given
  separately from it, so we do not present it as the separate Article 33,
  VIII transfer consent, and we do not claim one; the transfer mechanism
  remains under internal review. **Section 7.1** describes your LGPD
  rights, and turning the **AI readings** toggle off stops any further
  transfer of what you write.
- **Retention at OpenAI.** We do **not** have a Zero Data Retention arrangement. OpenAI's published retention table lists no abuse-monitoring or application-state retention for `/v1/moderations`, and we rely on that published policy. OpenAI does **not** use API inputs to train its models. We do not
  enable longer retention and do not enable org-side logging.
- **Retention at Tides.** The single yes/no `safetyFlag` is kept with the
  entry it belongs to, until that entry is deleted or you delete your
  account (the deletion cascade removes the flag with the row). The app
  does not currently offer deletion of individual entries; you can ask us
  to delete an entry, or to clear its flag, by email at any time
  (**Section 8**). The category scores are never retained. The same
  yes/no value on a reply is kept with the reply. The flag is
  included in your data export (**Section 8**).

### 6.5 Open-Meteo

Open-Meteo does two separate things for Tides, and they do not send the same
data. Earlier versions of this document described only the first and said
Open-Meteo receives "latitude and longitude only." That was a claim of
exhaustiveness, and it was not exhaustive.

- **Function one — the weather lookup.** When you save an entry, **our server**
  asks Open-Meteo for the weather at your coordinate. That request is made by
  the server, not by your phone, and it carries a latitude and a longitude and
  nothing else: no identifier, no account, no key, no header that could tie the
  request back to you, and not your device's internet address. For this flow,
  the older description was correct.
- **Function one, second kind of request — the room's sky.** Since version
  1.5 our server makes a second kind of weather lookup, up to forty times per
  half hour, described in full in **Section 3.4**. Each of those requests
  carries the **centre point of a grid square** roughly 55 kilometres across —
  a fixed position on a grid, not your coordinate and not any user's. It
  carries nothing else, for the same reason and in the same terms as above.
  What we do with the answers is count them; Open-Meteo is told nothing about
  how many accounts sit in a square, and nothing about who they are.
- **Function two — the place-name search.** The same service also runs a
  place-name search, which Tides uses whenever you look up a place by typing
  it — in Settings, both for your **current location** and
  for your **place of birth**. (Until version 1.14 this said "in onboarding and
  in Settings"; onboarding no longer asks for either.) This request is made **by the app on your
  phone**, and it carries more than a coordinate. It sends **the text you have
  typed** (each time you pause, once you have typed at least two characters)
  and **your interface language**; and, being an ordinary web request from your
  device, it reaches Open-Meteo from your device's own internet connection. It
  sends nothing from your account: no identifier, no name, no email.
- **Why the second one deserves naming.** When you are searching for the place
  you were born, the text you type *is* birth data by another route — the name
  of your birth town, before you have selected anything (**Section 3.3**
  describes what we then store). It is more sensitive than the coordinate it
  eventually becomes, and it was not disclosed until version 1.2.
- **Whether Open-Meteo is a sub-processor.** Earlier versions said "arguably
  not, because no personal data leaves us." That reasoning holds for the
  weather lookup and does not hold for the place search. We have no data
  processing agreement with Open-Meteo — it is a free public API used without
  an account and without a key — so we list it here, describe both flows
  exactly, and claim no contractual guarantee we have not obtained.
- **Location of processing.** European Union (Germany).
- **Their privacy policy.** [open-meteo.com/en/privacy](https://open-meteo.com/en/privacy)

### 6.6 RevenueCat, Inc.

- **Function.** Subscription entitlement management for **Tides+**
  (**Section 3.11**). When you buy, restore, or renew a Tides+
  subscription, the RevenueCat SDK inside the app validates the purchase
  with the store you bought it from — the App Store on iPhone, Google Play
  on Android — keeps track of whether your entitlement is active (including
  across reinstalls and new devices), and notifies our server by webhook so
  your account reflects the right state. RevenueCat is used the same way on
  both platforms, and the webhook tells us which store the purchase came
  from.
- **What RevenueCat receives.** A **pseudonymous app user identifier** —
  your Tides account ID, a random string, which we set as the RevenueCat
  "app user ID". It is not your name or email, and we send neither. Also:
  your **purchase and entitlement history** for Tides (which plan, the
  period type, renewal and expiry times), the **store purchase token or
  receipt** needed to validate the purchase (an App Store receipt on iPhone,
  a Google Play purchase token on Android), and the **device and app
  metadata** the SDK sends by default (device model, operating-system
  version, app version, platform, locale). We do **not** send journal
  content, birth data, location, mood data, name, or email, and we do
  **not** enable the SDK's optional device-identifier collection — no
  advertising ID and no IDFA is read or sent, on either platform.
- **Location of processing.** United States.
- **Transfer mechanism.** **Standard Contractual Clauses (SCCs)** under
  Commission Implementing Decision (EU) 2021/914. RevenueCat makes the
  SCCs available as the data transfer safeguard through its data
  processing agreement, which by its own terms forms part of RevenueCat's
  customer agreement automatically — it does not require a separate
  signature. RevenueCat's own published documents do not claim
  certification under the EU–US Data Privacy Framework, so we do not rely
  on that framework for this transfer. For users in Brazil, this is an
  international transfer under **Articles 33–36 LGPD**; the data involved
  is not sensitive personal data under Article 5, II LGPD, and the
  transfer relies on the contractual safeguards in RevenueCat's data
  processing agreement.
- **Their privacy policy.** [www.revenuecat.com/privacy](https://www.revenuecat.com/privacy)

### 6.6-bis Resend, Inc. — the company that carries our email

- **Function.** Sends the three messages named in **Section 3.1**: a code to
  confirm your address, a code to set a new password, and a note saying an
  account on that address already exists. That is the whole of what it does
  for us. It is not optional plumbing we could switch off and keep the
  feature: an email sign-in without a mail carrier would not work at all.
- **What it receives.** The address the message goes to, the subject line,
  and the body containing the six-digit code. **Nothing else.** Not your
  name, not your entries, not a word you wrote, not your mood, not your birth
  data, not your location, not your account identifier, and nothing about how
  you use Tides. It is not told whether you have ever written an entry, and
  it has no way to ask.
- **What it is.** A **sub-processor**: it acts on our instruction to carry the
  messages we ask it to send. Resend's public Terms incorporate a data
  processing agreement under **Article 28 GDPR**; we do not claim a separate
  agreement was signed.
- **Location of processing.** Resend is incorporated in the **United States**.
  Its service offers a European data region, but we have not independently
  verified the region selected for this account in the release record. We
  therefore do not promise that the address and message rest only in the EEA.
  Access by its staff from the United States is possible.
- **Transfer mechanism.** Resend’s public Terms incorporate its DPA and EU Standard Contractual Clauses for relevant restricted transfers. We have not verified a completed transfer impact assessment in release records and do not claim one. The Brazilian Article 33 position remains under internal review (Section 7.1).
- **How long it keeps a message.** A sending service retains a copy of what
  it sent, for a period set by its own policy, and it may also keep a note of
  addresses that bounced so that it does not keep mailing them. While a copy
  exists, the code inside it exists too — which is one of the reasons the
  codes stop working within minutes rather than hours.
- **Their privacy policy.** [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy)

### 6.7 Apple Inc. and Google LLC — geocoding, and why they sit outside the list above

**Railway (6.2)**, **Sentry (6.3)**, **OpenAI (6.4)**, **RevenueCat (6.6)**
and **Resend (6.6-bis)** are sub-processors: parties that process your data on
our behalf, on our instructions, under a contract that says so. This last entry is not one of
those — and neither, for the reasons given at the top of this section, are the
two sign-in providers (**6.1** and **6.1-bis**) or Open-Meteo (**6.5**). We
have kept it inside Section 6 rather than tucked away elsewhere, because a
reader looking for *who receives my data* looks here.

- **What happens.** When Tides needs a city name for a coordinate, your phone's
  operating system performs the lookup and sends the coordinate to **Apple** (on
  iPhone, through CoreLocation) or to **Google** (on Android phones carrying
  Google Play Services, which supplies the geocoder the platform itself does not
  include). **Section 3.4** sets out exactly what is sent, what comes back, what
  we keep of it, how rarely it happens, and how to prevent it entirely.
- **Why they are listed apart.** We hold no agreement with Apple or Google
  covering geocoding. We give no instructions, we cannot audit it, and we
  cannot require deletion. The request is made by your phone's own software,
  under the terms Apple or Google already has with you. Calling either a
  sub-processor would assert a contractual relationship that does not exist —
  so instead we tell you they receive the data, and tell you plainly that we
  cannot speak for what happens to it afterwards.
- **The counter-argument, stated rather than hidden.** Tides chooses to make
  the call and benefits from the answer, and a stricter reading could place us
  and the operating-system vendor in a shared responsibility for that step. We
  are, at minimum, the controller of the *decision to ask* — which is why the
  disclosure and its lawful basis sit in **Section 3.4** under our own name
  rather than being left to Apple's and Google's documents. What we do not
  claim is control we do not have.
- **Location of processing.** Not verifiable by us. Apple Inc. and Google LLC
  are United States companies, and both also operate infrastructure inside the
  EU; which of it answers a given geocoding request is not something the app can
  see.
- **Transfer mechanism.** We cannot offer one for this, and we will not pretend
  otherwise. See **Section 11**.
- **Their privacy policies.** [apple.com/legal/privacy](https://www.apple.com/legal/privacy) ·
  [policies.google.com/privacy](https://policies.google.com/privacy)

### 6.8 Apple appears in this document four times, in four unrelated roles

Apple turns up in more places here than any other company, and the roles have
almost nothing to do with each other. We keep them apart on purpose, because
what Apple can see — and who answers for it — is different in each one:

1. **Distributor.** Apple runs the App Store, which is how Tides reaches an
   iPhone at all. Nothing about your journal is involved in that.
2. **Merchant of record for a Tides+ purchase.** If you subscribe on iPhone,
   you buy from Apple and not from us; Apple holds your payment details and
   we never see them (**Sections 3.11 and 6.6**).
3. **Recipient of a coordinate**, when your phone turns it into a place name
   (**Sections 3.4 and 6.7**). That request is made by your phone's own
   operating system, not by us.
4. **Identity provider**, if you use Sign in with Apple (**Sections 3.1 and
   6.1-bis**).

Apple is **not a sub-processor of your Tides data in any of the four**, and in
none of them does it receive a single word you wrote. The only two in which
Apple learns anything at all about your use of Tides are the fourth — that an
Apple account signed in — and the second, that a subscription was bought.

Apart from the parties named in this section, nobody else receives your
personal data. If that changes, we will update this document and the **last
updated** date.

---

## 7. Your rights

Under GDPR, you have the following rights with respect to your personal
data. We honour them at no cost, in any of the three languages Tides
supports (ES, PT-BR, EN), within one month of your request (Article
12(3) GDPR).

- **Right of access (Article 15)** — to ask us what data we hold about
  you and to receive a copy.
- **Right to rectification (Article 16)** — to ask us to correct
  inaccurate data. Your name is the one field where this is worth a
  sentence: if you signed in with Apple, Apple gives us your name only once
  and can never give it to us again, so **your own edit in Settings →
  Account → Name is the route**, and a name you set there is never
  overwritten by a provider (**Section 3.1**).
- **Right to erasure (Article 17, "right to be forgotten")** — to ask
  us to delete your data. Using **Delete account** in Settings exercises
  this right directly.
- **Right to restriction of processing (Article 18)** — to ask us to
  stop processing your data while a dispute is resolved.
- **Right to data portability (Article 20)** — to receive your data in
  a structured, commonly used, machine-readable format. **Export my data**
  in Settings exercises this right directly; the format is JSON.
- **Right to object (Article 21)** — to object to processing based on
  legitimate interest. In Tides' case there are six: the Sentry
  crash-reporting and performance-measurement flows described in **Section
  3.10**, the room's-sky count described in **Section 3.4**, the record
  of your decision about the optional questions described in **Section
  3.2-bis**, the count of whether *What Tides notices* is switched on
  described in **Section 3.7-ter**, the record of which version of the app
  you use described in **Section 3.8-ter**, and the page where we count how
  Tides is used described in **Section 3.15**. There is no in-app opt-out
  toggle for any of them; you can object by email, and we will exclude your
  device from the crash and timing flows, exclude your account from the
  room's-sky count, from that count and from the page, delete the record of
  your app version and stop keeping it, and erase the decision record.
  **Section 3.2-bis** names the one consequence worth knowing before you
  object to that last one: with the record gone, the offer of the questions
  can appear again.
- **Right not to be subject to automated decision-making (Article 22)** —
  Tides does not make any automated decisions with legal or significant
  effects on you. Insights are informational, not decisional. Everything
  **Section 3.2** lists as profiling under **Article 4(4)** — including the
  drawing on the **You** page and *What Tides notices* (**Section
  3.7-ter**) — *is* profiling, and Section 3.2 says so plainly. None of it is
  an automated decision either: it grants nothing, withholds nothing, prices
  nothing, and ranks you against nobody.
- **Right to withdraw your consent (Article 7(3))** — at any time, for
  anything that rests on your consent, without affecting what was done
  before. The routes, one for each, are in **Section 2-bis** (your journal,
  AI readings and *What Tides notices*) and in the sections for birth
  data (**Section 3.3**), notifications (**Section 3.9**), Apple Health
  (**Section 3.2-quater**) and the optional questions (**Section
  3.2-bis**).

You also have the **right to lodge a complaint** with a supervisory
authority. The AEPD is ours; you may also lodge a complaint with the
supervisory authority in your country of residence.

### 7.1 If you are in Brazil (LGPD)

Brazil's **Lei Geral de Proteção de Dados (Lei 13.709/2018, "LGPD")**
gives you a set of rights mirroring GDPR, with some differences in
wording. In particular, under Article 18 LGPD you have the right to:

- Confirm whether we process your data.
- Access your data.
- Correct incomplete, inaccurate, or outdated data.
- Anonymise, block, or delete data that is unnecessary, excessive, or
  processed in violation of LGPD.
- Port your data to another service provider.
- Delete data processed under your consent.
- Be informed of the public and private entities with which we have
  shared your data (see **Section 6**).
- Be informed of the possibility of refusing consent and of the
  consequences of refusal.
- Revoke your consent.

**Sensitive personal data (Article 11 LGPD).** As a precaution, we treat
your journal, and what Tides works out from it about you, as sensitive
personal data concerning health (**Article 5, II**; **Section 2-bis**).
Since version 1.12, we rely on your consent under **Article 11, I LGPD**,
given when you accept the Terms of Use and this policy. The Terms set that
consent out in a section of its own, naming what it is for, that it
concerns your health, and that your data is kept and processed in the
United States. You can revoke it under **Article 8, §5**, by the routes in
**Section 2-bis**. You are entitled to know what refusing means (**Article
18, VIII**): Tides cannot keep a journal for you without it, so if you
choose **Not now** on an updated version and do not accept within 30 days,
your account is deleted; refusing or revoking it only for AI readings or
*What Tides notices* changes nothing else in Tides.

**International transfer of your data (LGPD Articles 33–36).** If you use
Tides in Brazil with AI readings on, your entry text is transferred
to OpenAI in the United States for the insight and the safety check
(**Sections 6.4 and 6.4-bis**). Since the ANPD grace period under
**Resolução CD/ANPD nº 19/2024** ended on **23 August 2025**, that transfer
relies on a valid Article 33 mechanism: either the ANPD standard contractual
clauses (*cláusulas-padrão*), or **specific and highlighted consent to the
international transfer under Article 33, VIII LGPD** — given separately from
the sensitive-data processing consent under Article 11, and expressly naming
the transfer to the United States and its risks. The Article 11 consent
described above is given with your acceptance of the Terms of Use and this
policy, not separately from it, so we do not present it as the separate
Article 33, VIII transfer consent, and we do not claim one: the transfer
mechanism remains under internal review. Until version 1.12 this paragraph
also said that the **AI readings** toggle was an opt-out rather than the
consent Article 11 contemplates; Article 11 is now answered above. Turning
the toggle off stops any further transfer of what you write. We do not rely on the "proteção da vida" exception (Article
11, II, "e"), which presupposes that consent cannot be obtained.

**The stored safety flag.**
As described in **Section 6.4-bis**, Tides stores the yes/no result of the
safety check as a `safetyFlag` on the entry. Under **Article 5, II LGPD**
that stored flag is *dado pessoal sensível* (sensitive personal data
concerning health), just as it is Article 9 data under GDPR. It is kept
with the entry until you delete your account, it is included in your data
export, and you can ask us to clear a flag you believe is wrong (Article
18, III LGPD — correction of inaccurate data) by writing to
`hello@example.com`. The retention of this sensitive record rests on
the Article 11, I consent described above.

**The room's sky, under Brazilian law.** The count described in **Section
3.4** rests, for people using Tides in Brazil, on **legitimate interest
(Article 7, IX LGPD)**, with the balancing carried out under **Article 10**.
The written assessment behind it is available on request. LGPD does not frame
this as a right to object in the terms of Article 21 GDPR, but **Article 18,
§2** lets you oppose processing carried out on a basis other than consent
where you believe the law has not been complied with — and, independently of
that, we will honour a request to be left out of the count from anyone,
wherever they are: write to `hello@example.com`. Nothing in the count is
an international transfer beyond what **Section 11** already describes: the
only thing that leaves our server is the centre point of a grid square, which
belongs to nobody, sent to Open-Meteo in the European Union.

**What Tides notices, under Brazilian law.** The conclusions described in
**Section 3.7-ter** are automated evaluations of your own check-ins. They
rest on your consent under **Article 11, I LGPD**, given on the terms of that
section and taking effect when you switch the feature on; switching it off
revokes it (**Article 8, §5**) and erases them at once. **Article 20 LGPD**
gives you the right to ask for a review of decisions made solely by
automated processing that affect your interests, including decisions that
define aspects of your personality. These conclusions decide nothing, but
they are about you, so we treat the right as applying. **Not really** sets a
sentence aside at once, switching the feature off erases them all, and you
can write to `hello@example.com` and ask us to review one. **Section
3.7-ter** sets out the criteria: what is read, over how long, and how a
conclusion closes. They are stored on our server in the United States; the
international-transfer position is the one stated in **Section 11**.

The Brazilian data-protection authority is the **Autoridade Nacional de
Proteção de Dados (ANPD)** — [www.gov.br/anpd](https://www.gov.br/anpd).

### 7.2 If you are in California (CCPA / CPRA)

Tides does not meet the revenue or volume thresholds that make us a
"business" subject to the California Consumer Privacy Act ("CCPA") /
California Privacy Rights Act ("CPRA"). However, as a matter of
transparency: **we do not sell or share your personal information** as
those terms are defined under the CCPA, and we do not engage in
cross-context behavioural advertising.

---

## 8. How to exercise your rights

For the rights we have wired into the app itself:

- **Export my data** — Settings → Your data → *Export my data*. Produces
  a JSON file containing your account profile, all your mood entries and
  their weather and sky snapshots, dreams, essay save state, stored generated
  readings and their context (including any historical Android natal stories
  or horoscopes), memory records, your answers to the optional questions in
  **Section 3.2-bis**, what *What Tides notices* holds for you and the record
  of when you switched it on and off (**Section 3.7-ter**), the record of
  the Terms of Use and this policy you accepted (**Section 2-bis**), the
  versions of the app your account has used (**Section 3.8-ter**), the labels
  (with their word-for-word fragments and whether you removed them), thread
  choices and replies with their answers (**Section 3.7-quater**), and — on
  every mood entry — the `safetyFlag`
  value described in **Section 6.4-bis**. The
  flag appears explicitly on each entry (`true` or `false`) rather than
  being left out; the export file carries a `fieldNotes.safetyFlag` note
  explaining, in plain language, what the value means and does not mean (it
  is not a diagnosis, it is not always accurate, and it is never shared).
  The file goes through the system share sheet so you can save it where you
  like. **The export is unencrypted; anyone with the file can read your
  entries. Store it somewhere you trust.** If you previously used the Android
  birth-based features, the JSON export also includes the birth details,
  chart and per-entry chart context still held on your account. The iPhone app
  does not display those fields before handing the JSON file to the system
  share sheet.

  **What the export file does not contain.** The JSON covers the stored
  categories named above; it does not include transient calculations
  that we do not separately keep. Nor does it include the plumbing that sits
  underneath your account: the sign-in identifiers Google
  or Apple gave us, the Apple revocation token (**Section 3.1**), your
  session records (**Section 3.8**), the short-lived code records in
  **Section 3.8-bis**, the subscription event ledger (**Section 3.11**), or the extraction-version marker and the fingerprint kept on each memory record (**Section 3.7-bis**).
  These are personal data too, and your **right of access under Article 15**
  reaches them even though the button does not — so if you want other omitted
  records, write to `hello@example.com` and we
  will respond to your access request. We would rather tell you where the
  button stops than let the file imply it is the whole of what we hold.

  **One thing we will not send you, and the reason.** If you have a Tides
  password, we hold a one-way hash of it (**Section 3.1**). That is personal
  data, and we are not pretending otherwise — but it is the one item we will
  refuse to put in an export or in an answer to an access request. Handing it
  over would give whoever receives the file something to attack your account
  with at their leisure, and would do the same to you if the request did not
  really come from you. We think withholding it is what **Article 15(4)** and
  **Recital 63** are for. Everything else about it we will tell you gladly:
  that it exists, what it is for, how it is protected (**Section 9**), how
  long it is kept (**Section 5**), and that nobody outside our database has
  ever seen it. **The dates beside it we will give you on request** — when
  your address was confirmed, and when the password was last set — because
  those tell you something true and cost you nothing.

  **One value in the export is derived rather than stored, and you should
  know which.** The `astrologyEnabled` field in your export reports whether
  the astrology layer is *effective* — that is, the switch on **and** a
  complete birth date, time and place (**Section 3.3**) — rather than the
  answer you gave. So if you consented and left the birth time blank, the
  file says `false` where your account records a yes. Your **Article 15**
  right reaches the stored answer as well: ask us and we will tell you what
  the account actually holds.
- **Remove birth details (Android)** — Settings → Birth data → *Remove birth
  details*. On iPhone, this control is not shown; write to `hello@example.com` if your account has historical birth details from Android and you want them removed. This is the withdrawal mechanism described in **Section
  3.3**: a press-and-hold control that clears your birth date, birth
  time, birth place, and the coordinates and chart derived from them, and
  deletes the natal-story text generated from that chart. It runs
  immediately and cannot be undone. It does not delete your account,
  your entries, or anything else — see **Section 3.3** for exactly what
  it leaves in place.
- **What Tides notices** — Settings → Your data → *What Tides notices*.
  Switching it on is your consent to it; switching it off withdraws that
  consent and **erases everything it noticed at once**, as **Section
  3.7-ter** describes. It cannot be undone.
- **Delete account** — Settings → Your data → *Delete account*.
  Your account is removed from the live database immediately. It is also how you withdraw your consent to
  the journal itself (**Section 2-bis**); writing to us to say that you
  withdraw it does the same.

**Your answers to the optional questions (Section 3.2-bis) have no button of
their own.** They go when your account goes. If you want them gone on their
own — sooner, or without deleting anything else — write to us and say so. We
do not ask why, we delete rather than hide, and we do not touch anything else
you have in Tides.

**The record of your decision about those questions is a separate thing, and
it has its own route.** It is not covered by your permission, so it is not
withdrawn by withdrawing one; it rests on a legitimate interest, and the way
to end it is to object under **Article 21**, by email. We erase it. Read the
last paragraphs of **Section 3.2-bis** first, because erasing it also ends
the thing it was doing for you: it is the reason the questions are not
offered to you again.

**Deleting one entry has no button either.** Write to us and say which entry.
We delete: the entry itself, with its weather snapshot; the replies
written beneath it and the answers given to them; its labels, and any label that
no other entry of yours mentions; its thread choice; its memory record; the
readings written for it; the sentence of it that another day's reading quotes, where the reading links it to the entry; the link by which a kept thread on another day was resumed from it; and the
records *What Tides notices* keeps as evidence tied to that entry. We do not
rewrite what is not tied to a single entry: the conclusions *What Tides notices*
has drawn, the weekly letter, any pattern text worked out across several
entries, and generated prose in another reading that reuses words of the entry without a link to it. *What Tides notices* erases its conclusions when you switch it off, and
deleting your account removes everything.

For everything else (objecting to crash reporting, asking us to correct
something, asking us to restrict processing, lodging a question, etc.):

- Write to `hello@example.com`. Please put "Privacy request" in the
  subject line; please include the email address associated with your
  Tides account.

We aim to respond within one month of receiving a request, as required
by Article 12(3) GDPR. If your request is complex, we may extend that
period by a further two months and will tell you why.

If we cannot verify that the request is coming from the account holder,
we may ask you to confirm from the email address associated with your
account. If that address is an Apple **Hide My Email** relay, or you
otherwise cannot write from it, say so — we will ask you instead for
something only the account holder could know, rather than refuse you a
right because of how you chose to sign in (**Section 3.1**).

---

## 9. Security

We take reasonable technical and organisational measures to protect your
data:

- **Transport.** All traffic between the Tides app, the Tides server,
  and our sub-processors is over HTTPS / TLS.
- **At rest.** The Postgres database is encrypted at rest by Railway. The
  refresh tokens that keep you signed in to Tides (**Section 3.8**) are
  stored as one-way hashes; the plaintext token is never persisted on our
  server.
- **Your password, if you have one.** Stored as a **scrypt** hash with a
  random salt unique to you, and with a version marker carrying the hashing
  parameters, so that the hashing can be strengthened later without locking
  anyone out. Scrypt is chosen over a plain hash on purpose: it is
  deliberately slow and deliberately memory-hungry, so that somebody who took
  our whole database could not simply run through a dictionary of common
  passwords at speed. It is one-way — there is no key that turns it back, and
  no version of this document will ever describe one. The password itself is
  never written to our database, never written to a log, and is not kept in
  memory beyond the instant it takes to check it. What you can do that we
  cannot do for you: do not reuse a password you use elsewhere. A hash
  protects the password; it cannot protect a password that has already leaked
  from somebody else's service.
- **The six-digit codes.** Stored as a one-way **keyed** hash, never as the
  number we sent (**Section 3.8-bis**). The key is held in our server's
  environment rather than in the database, so a database copy on its own does
  not carry it. A six-digit number is a small thing to protect by hashing
  alone, and we would rather say so than let the word "hash" do more work
  than it can: what really protects a code is that it stops working within
  minutes and can only be tried a few times before it is refused.
- **The one deliberate exception to that, named rather than buried.** If you
  signed in with Apple, the **revocation token** described in **Section 3.1**
  is stored as Apple issued it — unhashed, and not separately encrypted by
  us. It cannot be hashed: its entire purpose is to be replayed to Apple when
  you delete your account, and a one-way hash cannot be replayed. What
  protects it is the database's own encryption at rest, TLS in transit, and
  the access limit below — and nothing else. It is never used to authenticate
  anyone, never sent to your device, and never read by any other party. We
  set the exception out here so the sentence above is not left standing as
  though it covered everything on the server.
- **Access.** Only Tiago Oliver Pinheiro Oliveira has administrative
  access to the database. Sub-processor consoles (Sentry, Google Cloud,
  Railway, OpenAI, Resend) are protected by two-factor authentication.
- **Secrets.** On the device, your auth tokens are kept in your phone's own
  encrypted secure storage through `expo-secure-store` — the **Keychain** on
  iPhone, the **Android Keystore** on Android. On Android, the manifest
  blocks external-storage permissions so the app cannot accidentally write
  data to a shared location; on iPhone, an app's storage is confined to its
  own sandbox by the operating system.

No system is one hundred percent secure. If we ever become aware of a
data breach that is likely to result in a risk to your rights and
freedoms, we will notify the AEPD within 72 hours as required by Article
33 GDPR, and we will notify you directly without undue delay as required
by Article 34 GDPR.

---

## 10. Children and age

Tides is for people aged **16 and over**. That has been the minimum age in
the Terms of Use since their version 1.7, and it applies wherever you live.
It is our own floor, set as a precaution because your journal can hold
information about your health (**Section 2-bis**). It is the age **Article 8
GDPR** sets when a country has not chosen a lower one, it is above the age at
which Spanish law lets a person consent to an online service on their own
(**14**, **Article 7 LOPDGDD**), and it is above the age under which
**Article 14 LGPD** requires a parent's consent in Brazil. Until version
1.12 of this policy the minimum age was 13.

**We do not verify anyone's age.** You confirm that you are 16 or over when
you sign in, or when you accept an updated version of the Terms of Use and
this policy. Where you give us a birth date, the birth-date wheel in
**Settings** cannot accept one that would make you younger than 16. Until
version 1.14 this said the wheel stopped at 13; it has stopped at 16 since the
minimum age became 16 in version 1.12. Until version 1.14 it also said the
wheel was in onboarding, which no longer has one. Giving a birth date is optional, so
it is a limit on a value you choose to give us rather than a check we
perform. Where a birth date you gave us shows that you are under 16, Tides
does not offer *What Tides notices* (**Section 3.7-ter**) or the optional
questions (**Section 3.2-bis**).

**If you made your account before version 1.12 and you are under 16**, you
cannot accept the updated Terms of Use and this policy. You can export your
journal (**Section 8**) and delete your account, or choose **Not now**, after
which your account is deleted 30 days later (**Section 2-bis**).

We do not knowingly keep data from anyone under 16. If you are a parent or
guardian and you believe we hold data from someone under 16, write to
`hello@example.com` and we will delete the account.

---

## 11. Cross-border transfers

Your data is processed outside the European Economic Area by our Railway server and database in the United States, and may also reach other recipients named in **Section 6**:

- **Google LLC** (Sign-In) — United States, under the EU–US Data Privacy
  Framework (Google is a certified DPF participant).
- **Apple Inc.** (Sign in with Apple, on iPhone only) — United States. Two of
  the three requests our server makes to Apple carry something that relates
  to you: the exchange of your one-time authorization code at your first
  sign-in, and the revocation call when you delete your account
  (**Sections 3.1 and 6.1-bis**). Each carries a token that identifies, to
  Apple, an Apple account Apple already knows; neither carries anything you
  wrote. **We hold no Standard Contractual Clauses with Apple for this, and
  we have not independently confirmed whether Apple Inc. is a certified
  participant in the EU–US Data Privacy Framework — so we claim neither.**
  That is a gap we are naming, in the same terms as the geocoding entry
  below, rather than a safeguard we are asserting. If you would rather your
  sign-in did not rest on a position we have not verified, Google Sign-In is
  offered on iPhone as well, and it rests on Google's Data Privacy Framework
  certification named above.
- **OpenAI** (daily AI reading, check of reply answers and safety check; the writing out of a recording, when you speak an entry; Android-only astrology calls; the weekly sky illustration, which carries no personal data) — API processing can occur in the United States. OpenAI’s public Services Agreement incorporates a DPA with EU Standard Contractual Clauses. We have not verified a completed transfer impact assessment in release records. Since version 1.12 the special-category condition is the explicit consent in Section 2-bis; the Brazil Article 33 position remains under internal review (Sections 6.4, 6.4-bis and 7.1).
- **RevenueCat, Inc.** (dormant Tides+ entitlement management) — United States. Its public terms incorporate a DPA with EU Standard Contractual Clauses. Tides+ has no active iPhone purchase surface; see Section 6.6.
- **Resend, Inc.** (account email) — a US company; the storage region selected for this account has not been independently verified, and US staff access is possible. Its public terms incorporate a DPA with EU Standard Contractual Clauses. We have not verified a completed transfer impact assessment in release records; see Section 6.6-bis.
- **Railway** (server and Postgres database) — United States (`us-west2`, California), including account, journal, dream, essay-state and *What Tides notices* data. We have not verified an executed Railway DPA/SCC or a Brazil Article 33 mechanism for this deployment. Railway’s public DPA template lists no special-category data; its fit for Tides journal and health-inference data remains unresolved.
- **Sentry** — European Union (Frankfurt); no transfer outside the EEA.
- **Open-Meteo** — European Union; no transfer outside the EEA. This covers
  every flow described in **Section 6.5**: the weather lookup our server makes
  at your own coordinate, the room's-sky lookups our server makes at grid
  centre points (**Section 3.4**), and the place-name search your phone
  makes.

There is one more disclosure that belongs in this section even though it is not
a transfer *we* make, because a coordinate reaching a United States company is a
cross-border question whichever label the recipient carries:

- **Apple Inc. and Google LLC** (turning a coordinate into a place name —
  **Sections 3.4 and 6.7**). The coordinate is sent by your phone's operating
  system, not by us and not through our server. Both companies are established
  in the United States and both also run infrastructure in the EU; we cannot see
  which of it answers a given request. Because this is not processing carried
  out on our instructions, **there are no Standard Contractual Clauses between
  us and either company for it, and there is no transfer mechanism we can
  produce on request.** That is a gap we are naming, not a safeguard we are
  claiming. Google LLC is certified under the EU–US Data Privacy Framework —
  the basis relied on for Sign-In above — but we have not independently
  confirmed whether that certification covers a system geocoding request, and we
  make no assertion about Apple Inc.'s position here. What we can give you
  instead is the means to avoid the disclosure altogether, which **Section 3.4**
  describes: withhold location permission, and type your place rather than
  tapping *Use my location*.

You can ask for a copy of the transfer mechanism relied on for any of the
sub-processors above by writing to `hello@example.com`.

---

## 12. Changes to this policy

This is version **1.16.1**. The last-updated date above applies to all three languages.

**What changed in 1.16.1.** The changes below, and corrections describing the daily reading's tentative interpretation, its label inputs and stored labels, the older source entry of a resumed thread, password sign-in and the server request log. These corrections describe existing processing; they introduce no new collection, recipient or purpose and change none of your rights.

- **Speaking an entry now always goes through OpenAI (Section 3.2-quinquies, In short, Sections 3.12, 6.4 and 11).** Version 1.16 described two ways of writing out a spoken entry: on your phone, where the audio never left it, and through OpenAI. The first has been removed. Whenever you press Speak, the recording is sent through our server to OpenAI to be written out, and Speak is offered only while AI readings are on. Everything else about it is as 1.16 described: we do not store or log the recording on our servers, OpenAI's published retention table lists no abuse-monitoring retention for the endpoint, the words become an entry only when you save, the 15-minute daily limit and its records are unchanged, and Tides no longer asks for the iPhone speech-recognition permission. **Why no new notice is owed for it.** The version of Speak that 1.16 described on-device was never available to an ordinary account: speaking was switched on only for the account of the person who runs Tides, and the app version that introduces it has not been released. The in-app notice for 1.16 has not yet been shown to anyone, and it now states that the recording is sent to OpenAI. The existing 1.16 notice, where shown, and the disclosure displayed before recording now describe the cloud-only feature.
- **Corrections.** Two statements in earlier versions were inaccurate and are corrected here. First, a repeated request for the same recording does not always avoid a second sending to OpenAI: the ten-minute cache of returned words can lose an entry (after a failure, when it is full, or when our server restarts), and then the recording may be sent again and is counted again against the daily limit (**Section 3.2-quinquies**). Second, the glossary named Railway, Sentry, OpenAI and RevenueCat as the sub-processors; Resend, described in **Section 6.6-bis**, is also one.
- **Wording.** The app now uses one word for each thing: what you write is an **entry**, what Tides writes back about one entry is a **reading**, and the piece Tides writes once a week is the **letter**. The control in **Settings → Your data** that was called **AI reflections** is now called **AI readings**, and the iPhone first-use choice says **Allow AI readings**. This version changes the words to match, throughout this policy outside this history. It changes nothing about what we collect, who receives it, why, how long we keep it, or your rights: the same switch does the same thing and covers the same processing as before. It also corrects three statements that were already inaccurate in 1.16 and earlier. First, the check of a reply's answer also receives the question from the reading, when the reading asked one; we had said it did not receive the reading (**Sections 3.7-quater, 6.4 and In short**). Second, the weekly letter sends each entry's text as written, but shortened with an ellipsis where needed to fit a shared 3,500-character limit for the week, not always in full (**Section 6.4**). Third, OpenAI's published retention table lists no abuse-monitoring or application-state retention for the safety check's endpoint (`/v1/moderations`), so the 30 days we had stated for it do not apply (**Sections 6.4 and 6.4-bis**). None of the three changes what we choose to send, to whom or why. The first names one more item that the call already carried, to the same recipient and for the same purpose; the second and third describe less data and less retention than we had said. App versions released before this one still show the old names. In the entries below, which keep the words they used when they were written, **AI reflections** means the control now called **AI readings**, a **weekly reflection** means the weekly letter, and a **reflection** or **reflection sentence** means the words of an entry. Under the rule at the end of this section, the wording change is a third-digit correction and no new in-app notice is owed for it.

**What changed in 1.16.** You can speak an entry, and this version describes what that sends and keeps. Version 1.16 has a leading version and an in-app notice, because it adds a way for something you say to reach OpenAI that earlier versions did not have.

**What Tides does now.**

- **Speaking an entry** (new **Section 3.2-quinquies**; **In short, Sections 3.12, 5, 6.4 and 11**). In the check-in you can speak instead of typing. (As first published, this version also described a route in which the audio stayed on your phone; version 1.16.1 removed that route before it reached any ordinary user, and the recording is now always sent, as Section 3.2-quinquies says.) With AI reflections on, the recording is sent through our server to OpenAI to be written out; Tides does not store or log it on its servers, and OpenAI's published retention table lists no abuse-monitoring or application-state retention for the transcription endpoint. The words go into the entry box and become a saved entry only when you save; unsaved words may be kept on your phone as Section 3.2 describes. The microphone permission is asked only when you first use Speak. Our server keeps, for up to two days, a count of the seconds you have had written out, with the time our server accepted a recording while it is written out, and a short record of each recording it accepts to send to OpenAI, without your account identifier, to apply a limit of 15 minutes of speech a day, counted from the length it measures for each recording, and a limit on recordings written out at once. Our server also keeps the returned words in memory, with a request key, for up to ten minutes from the start of the request, so that a repeated request can reuse them while that cache entry remains available (otherwise the recording may be sent to OpenAI again). The route through OpenAI reaches accounts in stages.

**Corrections.**

- **Section 3.12** said Tides does not request or read the microphone. That is true until you press Speak, and the bullet now says so.

**What changed in 1.15.1.** One correction and one phrase.

- **Section 3.7-ter** now distinguishes the server's daily pick from older builds' display of up to two sentences at a time.
- **Section 3.4** now says that, when an entry is sent to the app, our server works out from its saved place and time the local hour at which it was written, only so the app can choose the entry's decorative image.

The first corrects a sentence that was not accurate for some app versions. The second names a use of data we already hold that stores nothing new, sends nothing to anyone and changes none of your rights. Under the rule at the end of this section, both are third-digit corrections, and no new in-app notice is owed.

**What changed in 1.15.** Notifications are offered in a new place, replies are checked against your own words, a weekly sky illustration is drawn by AI, and several sentences are corrected.

**What Tides does now.**

- **A weekly sky illustration** (new **Section 3.6-bis**; **Sections 2, 5, 6.4 and 11**). On Android, with astrology on, once a week Tides has an OpenAI image model draw one illustration of that week's sky, the same for everyone and with no data about you; a second call checks it. Your phone downloads it from our server, which receives the week and the phone's network address. It is switched on in stages; until then the app shows its fixed illustrations. The share card does not use it.
- **Notifications are offered once, on the page of a newly saved day** (**Sections 3.9 and 4**). Onboarding has no Notifications step any more. The same three rows are offered once, at the end of the day page of an entry you save after you first open Tides. The rows, the line under each, the rule that only the daily reminder starts on, the shared limit, and the rule that nothing is stored as on until you tap **Save** and the device allows it are as they were. An account made with an earlier version that had not finished the earlier setup is offered it too, once; nothing it had chosen is changed. The app keeps three single-word markers for it on the phone (**Sections 3.9 and 5**).
- **A check of each answer against your words** (**In short, Sections 3.7-quater and 6.4**). When OpenAI writes the first answer to a reply, up to two further calls check it against your entry and your reply before you see it. The description in 1.14 did not say so.

**What the app shows.**

- **The city is no longer shown on the day page** (**Section 3.4**). It is still kept with the entry and in your export; earlier versions of the app still show it.
- **Onboarding no longer asks for a name** (**Section 3.1**). You can add one in Settings → Account → Name.
- **The weekly horoscope card** now carries a night-sky illustration chosen by the week instead of a small moon (**Section 3.13**). It is not drawn from your chart or your data.

**Corrections.**

- **Section 3.13** said the card sat over a small moon and did not list everything on it. The list is now complete.
- **Section 3.3** said everything else in your account stays exactly as it is when you remove your birth details. Removal also clears our cached copy of the day's general sky text.
- **Section 12, version 1.14,** said the app shows the place on the day's place line. It no longer does.
- **Section 6.4** named models that no longer ran the daily reading and did not name the model that checks answers. It now describes each task without tying the disclosure to a particular model name.
- **The summary of changes shown in the app** described the birth date as our age gate. It is not one (**Section 10**).

**Why a leading version, with a notice.** This version describes a new use of OpenAI (a picture drawn from the sky, with nothing about you in it), a further call on your words (the check of each answer, which sends your entry and your reply to OpenAI again), and a new place for the notification invitation. Those change how your data is used, so under the rule at the end of this section you are shown the screen with **Accept** and **Not now**. No new company receives anything: OpenAI already receives what **Section 6.4** lists. A version of Tides released before this one cannot show the screen or the invitation and keeps working; you are asked the first time you open a version that can.

**What changed in 1.14.** Tides now reads more of what you write and shows more of it back to you, and onboarding is shorter. This version describes both, and corrects several sentences that were not accurate.

**What Tides keeps and sends when you write.**

- **The daily reading is written differently** (**Sections 3.7 and 6.4**). It no longer carries a comparison with your previous entry and a few facts from your earlier entries. It is given up to two short passages from earlier entries of the previous sixty days, word for word, where they share a subject with today's, and the titles, openings and questions of your last few readings. It can quote one sentence of those passages back to you. It is stored as its parts, with a yes/no marker for whether it treated the day as a very hard one (a reading from our fallback list is stored as a title and a body).
- **Labels on each day, and a kept thread** (new **Section 3.7-quater**, **Sections 3.2 and 3.7-bis**). Tides reads out of an entry a few labels (themes, people, places), each with the short word-for-word fragment it rests on, and shows them on the day's page, where you can remove any of them. Names of other people you write about can become labels (**Section 3.2**). The call that makes the record also sends, as one line, the names and places you used in earlier entries. This happens on our server for every entry you write with AI reflections on, whichever version of the app wrote it.
- **Replies** (**Sections 3.7-quater, 6.4 and 6.4-bis**). You can answer a reading, up to twice. The first answer may be written by OpenAI from your entry, the reading and your reply, and then gives back what you said without a question; a fixed line is used instead when the provider fails or Tides has no capacity at that moment, and a flagged reply gets no answer; the second is always a fixed line that no model writes. Both replies go to the safety check first.
- **One pass over earlier entries, once** (**Section 3.7-bis**). Shortly after this version is published, the written entries of the previous ninety days that already have a record are sent to OpenAI once more, to give them labels, for accounts that wrote in the five days before the run.
- **A longer reflection and more unsaved words on your phone** (**Section 3.2**). A reflection can now hold up to 5,000 characters, and unsaved words are kept on your phone in four situations instead of one, plus a store of their own for the words of a conflicting dream.

**What the app shows, and what it keeps on the phone** (**Sections 2, 3.2, 3.2-ter, 3.3 to 3.7-quater, 3.9 and 6.4**).

- The screen called **Journey** (**Viaje**, **Caminho**) in earlier versions of the app and of this document is now called **Journal** (**Diario**, **Diário**). The name is changed throughout; nothing it holds changed because of it.
- **The sky.** The sky page that Echoes opens onto is now the astrology page, and its door shows only when astrology is in effect. The moon, light, warmth and room cards are gone from current versions of the app. The weather, the moon, the light and the place are still stored with each entry and are in your export, and the app shows them only where they say something (in a reading, in a pattern, on the day's place line). The room's sky of **Section 3.4** is still worked out when an earlier version asks for it; newer versions no longer ask.
- **The weekly reflection** is written for any account with AI reflections on, on either phone (**Section 6.4**). It was never limited to Android; this document said Android only. iPhone now shows it when it was written without the astrology layer.
- **Dreams** (**Section 3.2-ter**): up to 5,000 characters; the switch is called **Dreams**; the Journal offers it once; the words of a dream that conflicts with a saved one are kept on the phone in a store of their own. Nothing about dreams reaches OpenAI.
- **A second way to astrology settings on Android** (**Section 3.3**): a card in Echoes.
- **The memory record** holds a one-way fingerprint of the reflection it was made from (**Section 3.7-bis**). **Echoes** lists your latest themes, with the words each rests on, your people and places as names, and up to two open threads (**Section 3.7-quater**).
- **Notifications** (**Section 3.9**) are now described from what the app does: what fires **New in Echoes**, that **A moment to write** is planned at most once a day and left out on days with a scheduled moon notice, and the shared limit.
- **The one pass over earlier entries** reaches only accounts that wrote in the five days before it runs (**Section 3.7-bis**).

**Onboarding and notifications** (**Sections 3.3, 3.9, 4 and 6.5**). Onboarding no longer asks about astrology, birth data or your location; those choices are made in Settings, and the composer asks for your location when you write. Its Notifications step shows three rows and only the daily reminder starts on. The moon-phase and new-in-Echoes notices share one budget of two a week, and never both on the same local day; the daily reminder is planned at most once a day and left out on days with a scheduled moon notice.

**Corrections.**


- **Section 3.7-bis** said the record "holds five things and nothing else" and that your reflection is not in it. It also carries a marker of the extraction version, and the labels beside it hold word-for-word fragments.

- **Section 3.1** said you chose the language and theme in onboarding. The language is taken from your phone and both are changed in Settings.
- **Section 10** said the birth-date wheel is in onboarding. It is in Settings, and it stops at 16, as it has since version 1.12.
- **Section 6.4 and the In short list** said that your name, your email address, your account, your birth details and your coordinates never go to OpenAI. We do not attach them as fields of their own, but what you write can contain them, and goes as it is.
- **Section 3.9** said Tides keeps to at most one notification a day. It no longer says so: the moon-phase and new-in-Echoes notices share one weekly budget, and the moon-sign notice and the daily reminder are outside it.

- **Section 6.4-bis** did not say what happens when the safety check cannot finish. It now does.
- **Several sentences read "until this version"** where the version they meant is now named.

**Why a leading version, with a notice.** This version keeps new things about you (labels, fragments, the names of people and places, replies), sends new things to OpenAI (passages of your earlier entries, names, your replies), and reads your earlier entries once more. Those change what we collect and how it is used, so under the rule at the end of this section you are shown the screen with **Accept** and **Not now**. No new company receives anything: OpenAI already receives what **Section 6.4** lists. A version of Tides released before this one cannot show the screen, and you are asked the first time you open one that can; labels are read on our server for every entry whichever version wrote it, so a person on an older version has them kept without seeing them.

**Four more corrections, carried here.** These were prepared as a separate version 1.13.1, a third digit with no in-app notice, because they change nothing we collect, nobody who receives it and none of your rights. Version 1.14 is published in the same release, so 1.13.1 was never published and they are made here.

- **Section 3.7-bis** said the memory record is produced by the same call to OpenAI that writes your daily reading. It is produced by a call of its own, made alongside it.
- **Section 6.4** named `gpt-4o-mini`. The daily reading and the record run on `gpt-4.1-mini`, and the weekly reflection, the weekly horoscope and the natal story on `gpt-4.1`.
- **Section 10** said the birth-date wheel stops at 13. It stops at 16, and has since version 1.12.
- **Sections 2-bis, 3.2-bis, 3.2-ter, 3.3, 3.7-bis, 3.7-ter, 3.14, 5 and 8** described database backups and a period of up to 30 days in which deleted data would rotate out of them. Those sentences are removed. What this policy says about deletion stays as it was: your data is removed from the live database immediately (**Section 5**).

**What changed in 1.13.** Two things: one new record, and a page this policy
should have described long before now.

**Which version of the app you use.** Each request the app makes already
carried its platform and its version number. We now keep them on your
account, one row for each platform and version with the first and the last
time we saw it, so that we know when an older version of Tides is no longer
in use before we change anything it needs. The new **Section 3.8-ter** sets
it out: it rests on our legitimate interest, it is in your export, you can
object to it, and it is deleted with your account.

**The page where we count how Tides is used.** Since June 2026 a private page
that only Tiago uses has counted how Tides is used, from the records it
already keeps, and listed accounts with their activity. This policy did not
describe it. The summary at the top and **Section 3.12** said that we measure
no retention or feature usage, that we build no funnels or cohorts, and that
the only counts we make are two about *What Tides notices*. The page counted
returns and weekly cohorts from June 2026, and switched-on features and first
check-ins from September 2026; from June it also counted mood words and
intensities, and listed each account's email address, activity and sun sign.
Those sentences were false for as long as they were published. This version
adds to the page counts of dreams, memory records, sets of answers to the
questions and *What Tides notices*, none of them shown when it would
describe between one and four people, and the
version of the app each account last used. The new **Section 3.15** sets out
all of it: what it counts, what it withholds when numbers are small, the list
of accounts, what it never reads (no reflection, no dream, no answer, and
never the safety flag), the bases it rests on, and how to be left out.
**Section 3.7-ter** now names the counts about *What Tides notices* as they
are made, which are not the two it said we might make. **Sections 2-bis,
3.2-bis, 3.2-ter, 3.7-bis, 3.8, 3.10, 3.12, 3.14, 7 and 8**, and the summary
at the top, change to match.

**Why a leading version, with a notice.** We now keep something new about
you, the version of the app you use, and the page reads what we treat as
health information for a purpose this policy had not named. Both change what
we collect and how it is used, so under the rule at the end of this section
you are shown the screen with **Accept** and **Not now**. No new company
receives anything, and nothing new is sent to anyone.

**Four corrections ride with it.** The summary at the top said "until this
version" of a change made in version 1.8; it now names 1.8. It also said "We
do not sell or share your data"; it now says that we do not sell it or share
it for advertising, and points to **Section 6** for who receives it.
**Section 2-bis**, which described the screen for version 1.12 only, now
describes it for whichever version asks. And **Section 3.8** listed "an
optional user-agent string" among what a session holds; Tides has never
filled that field in, and the section now says so.

**What changed in 1.12.** Two things change in how Tides works, and this
policy changes with them. One is how you agree to what it describes; the
other is a new, optional feature.

**How you agree, and the health information in your journal.** Until this
version, this policy rested your journal on the contract alone (Article
6(1)(b) GDPR) and said openly, in **Sections 3.2, 3.2-ter, 3.7-bis, 6.4-bis,
7.1 and 11**, that it had not settled the separate condition for the health
information your journal can hold (Article 9 GDPR; Article 11 LGPD). This
version settles it. As a precaution, we treat your journal, and what Tides
works out from it about you, as health information, and the condition we
rely on is your **explicit consent**, given when you accept the Terms of Use
and this policy. A new account gives it by signing in. An account made
before this version is shown, once, a screen in the app that sets out what
changed, with **Accept** and **Not now**. **Not now** leaves your journal
readable for 30 days, after which your account is deleted. We now keep a
record of which version you accepted and when, and of the date you chose
**Not now**. The new **Section 2-bis** sets all of it out, including how to
withdraw; the sections that called the condition unresolved now point to
it. What this policy says about transfers outside the EEA and Brazil, and
about where our server is, has not changed.

**What Tides notices.** A new feature, off until you switch it on. Over
weeks it looks across your check-ins for a few kinds of change and offers
each back to you as a sentence you can agree with or set aside. The new
**Section 3.7-ter** says what it reads (the mood word you chose, where it
sits on the dial, when you checked in, and the themes of your memory
records, over the 180 days before), what it keeps (the conclusions, the
check-ins each rests on, your answers, which sentences were shown to you, and
the day's choice for **Echoes**), that only you see it and no AI is
involved, that switching it off erases it at once, what your export holds,
and the two counts across all of Tides that we may make about it. The memory
record (**Section 3.7-bis**) gains a third use, the themes it holds.
**Section 3.2** lists the feature as a fourth thing worked out from your
entries, and **Sections 3.2-bis, 3.2-ter, 3.10, 3.12, 5, 7, 7.1, 8 and 11**
change to match.

**The minimum age is now 16** (**Section 10**). It was 13.

**Why a leading version, with a notice.** It changes the condition we rely
on for your journal, it adds processing about you and data we keep, and it
adds a way an account can end: deletion 30 days after **Not now**. Nothing
new is sent to anyone, and no new company receives anything.

**A small correction rides with it.** The Spanish and Portuguese versions of
**Section 3.2-ter** carried a bracketed drafting note before the sentence
about changing a dream on the same day. It has been removed; the sentence
was already true, and this English text never carried the note.

**What changed in 1.11.1.** Two corrections. The first is the kind this
document has had to make before: a passage that told you something was not
kept.

**Section 6.4**, under *Beside your entry*, said that the line of facts from
your own earlier entries that goes with your daily reading "is not kept",
and **Section 3.2** said it was "not stored as anything of its own". We do
not keep the line as it was sent. We do keep the facts in it. Since those
facts first went with your daily reading, in version 1.10, each daily
reading made from a written reflection has been stored with the context it
was written from (**Section 3.7**), and that context holds them: how many
days ago you last chose the same mood word, and whether that was also the
same part of the day or the same kind of weather; whether your last three
entries were felt more or less strongly than today's; and the short keyword
for a subject that has come up in this month's entries, with how many of
them. They are kept as long as the reading is, they are in your data export,
and they are deleted with the entry or with your account. **Sections 3.2,
3.7 and 6.4** now say so. The summary at the top of this document named only
two things derived from your entries and kept. It now names these facts too
and corrects the claim that the drawing itself is kept: your phone works it
out each time. **Section 3.7** also described a daily reading's stored
context as your entry and the sky context for that day; it now also names
the moment you wrote and the comparison with an earlier entry, which were
stored with it too. It also clarifies the different context kept when the
reflection is empty.

The second is in **Section 3.2**, which said that we draw no health
inferences beyond the safety check, and that the safety check is the one
place where we derive a health-relevant signal from your reflection.
Neither was accurate. The memory record in **Section 3.7-bis**, which this
document already treated as Article 9 data, is derived from your
reflection, and one of the short lines on **Journal** and **Echoes**
compares your recent mood words with earlier ones. Both sentences now say
so. Nothing about what we collect changed.

**Why a third digit rather than a leading one.** Under the rule at the end
of this section, both are corrections: each describes processing that was
already happening and was described wrongly. Neither changes anything about
what we collect, who receives it, how long it is kept or what your rights
are. The facts beside your entry were kept in the same place, for as long,
before this version too. The memory record and the line on **Journal** and
**Echoes** were made the same way before this version as after it, and this
document already treated the memory record as Article 9 data. So: a third
digit, and no in-app notice.

**What changed in 1.11.** Sections 2 and 3 now describe the platform split: the iPhone app is a journal without astrology or birth-data steps; the optional astrology layer described elsewhere applies to Android. The iPhone first-use choice for sharing check-in data with OpenAI is stated separately from Android's default-on setting. Sections 3.2-ter, 3.2-quater and 3.14 describe the optional dream journal, iPhone Apple Health writing and the choices you make about essays. Section 3.4 now names the approximate place and light kept with a new entry, the more precise place-name lookup on the phone, and the rounded point sent to us. The section on local copies of entries and the widget description have also been corrected. The unresolved Article 9 and LGPD Article 11 questions are named rather than presented as settled.

**Correction of an earlier storage-location claim.** Versions up to 1.10 said that Railway's server and Postgres database were in the EU `eu-west` region. A check of the current production deployment manifest shows `us-west2` in California, United States. Sections 3, 6.2 and 11 now state that location. We have not verified an executed Railway DPA/SCC or a Brazil Article 33 transfer mechanism for this deployment, so this document does not claim one. The earlier statement in the 1.9.2 history below that EU location had been verified was incorrect; it remains as history with this explicit correction. This change describes a discovered fact, not a new move of user data.

**Previous version 1.10.** The **last updated** date is at the top of this
document.

**What changed in 1.10.** Your daily reading is now written from more of the
sky and from a few facts about your own earlier entries, and from less of
what used to go. **Section 6.4** is amended to say exactly what travels to
OpenAI with it now, and this entry is the plain account.

**What goes now, that did not.** The weather around you, in words rather
than figures — what the sky was doing, the temperature and what it felt
like, the wind, whether the pressure was rising or falling — and the phase
of the moon; the weekday and the local time you wrote, and how far that was
from sunrise or sunset; one line comparing that weather with your previous
entry; and one line of at most three plain facts from your own entries —
when you last chose the same mood word, whether your last three entries
were felt more or less strongly than this one, and a subject that has come
up in three or more entries this month. Every one of those is worked out on
our server from entries and weather we already held for you; nothing new is
collected, and nobody new receives anything.

**What no longer goes.** The calendar date of the entry — the weekday and
the time of day are enough for the reading, and a date was the one thing in
the request that could be tied back to a day of your life. And the digest of
your previous thirty days: whether your week read heavier or lighter,
recurring subjects as English keywords, and unfinished things in your words.
It is retired. The record it was built from (**Section 3.7-bis**) is still
kept, exactly as before, and that section now says more narrowly what it is
for: one clause of the new line, and the card on your Journal. **Sections
3.11-bis and 4** are amended to agree, and the summary at the top of this
document is rewritten.

**One correction rides with it.** Until this version the intensity you chose
went to the model as a mood adjective — `heavy (4)` — which named a feeling
you had not picked; the slider in the app asks *how strongly* your word
applies, not which feeling you had. It now goes as that: `felt a lot (4 of
5)`. The description in Section 6.4 was accurate about what went; what went
was wrong about you. We would rather say that than let it pass.

**Why this is a new version and not a third digit.** Nothing here changes
who receives your data, where it goes, how long it is kept, or your rights,
and less of your writing's phrasing crosses than before. But the line of
facts about your own entries is a new automated look at your behaviour
across them, which **Section 3.2** now names as the third thing we call
profiling, in the same terms as the other two. That is more processing
about you in the sense the rule at the end of this section means, even
though it is fewer bytes, and the arrival of the digest it replaces was
announced with a notice. So: a leading version, the calm in-app notice, and
the option — as always — to delete your account from Settings before it
takes effect for you. If you would rather your reading were written from
your entry alone, the **AI reflections** toggle still governs the whole of
it: off, and nothing goes.

**One sentence in Section 6.4 is written to outlast a change we may make.**
It names the model we use today — the provider is still OpenAI — and says
that moving to another model from the same company, under the same terms,
is a third-digit correction. A change of company would not be; that is a
change to this section with a notice.

**What changed in 1.9.2.** Two places where this document described a
location it had not verified now state a verified one, both confirmed on
**17 September 2026**.

**Resend's data region.** Version 1.9 introduced **Section 6.6-bis** and
deliberately claimed **no** EU region for it, treating the United States as
the resting place, because nothing we could check from the outside said
otherwise. The region is now confirmed: the domain our mail is sent from is
in **Resend's EU data region, in Ireland**, so your address and the six-digit
code rest inside the EEA. **Section 6.6-bis** and the Resend entry in
**Section 11** say so. What has not changed is the safeguard: Resend is a
United States company whose staff can reach that service, which is a transfer
under Chapter V even though the data does not move, and the **Standard
Contractual Clauses** still cover it. This correction is in your favour and
narrows nothing.

**Railway's region.** **Sections 6.2 and 11** have said `eu-west` since
version 1.0, and the setting had never actually been read in the Railway
console. It has now been, and it is correct — the server and the database are
in Europe. No published sentence changes. We record it here because 1.9 put
something new in that database: the hash of your password and the hashes of
the six-digit codes, the first authentication secrets Tides has ever held,
and *where* those rest deserves to have been checked rather than assumed.

Neither item changes what we collect, who processes it, how long it is kept
or what your rights are, so under the rule at the end of this section this is
a third-digit correction and no new in-app notice is owed for it.

**What changed in 1.9.1.** One place where your own words can rest on your
phone is now named. When you edit an entry you already saved and close it
without saving, the app offers to keep the unsaved version for later; taking
that offer writes it to your device. **Sections 3.2 and 5** now say so —
what is in it, that it is encrypted on the device, that it never reaches our
server, and the four things that erase it. Nothing new is collected, nobody
new receives anything, and none of your rights change: the entry on our
server is still the one you last saved. Under the rule at the end of this
section that makes it a third-digit correction, and no new in-app notice is
owed for it.

**What changed in 1.9.** Tides has a third way to sign in, and with it two
firsts: the first secret of yours we have ever stored, and the first message
we have ever sent you. Four smaller corrections ride with it, and all four are
places where this document had gone out of step with the app.

**First — you can now sign in with an email address and a password, and that
means we hold a password.** Not the password: a one-way scrypt hash of it,
from which what you typed cannot be recovered. **Section 3.1** describes it,
along with the six-digit codes that confirm your address and let you set a new
password if you lose yours, and **Section 3.8-bis** — which is new —
describes the short-lived record that exists while a code is live and how
quickly it goes. **Sections 5 and 9** are amended to agree with it: what is
kept and for how long, and what protects it. Sign in with Apple and Google
Sign-In are unchanged, they remain the way most people will get in, and Apple
is still offered first on iPhone.

**Second — Tides sends you email, and until this version this document said
in so many words that it never would.** Section 3.1 said: *"Tides does not
send you email. There is no welcome email, no newsletter, no digest, no
notification by email, and no password reset (there is no password)."* That
was true when it was written and it is not true now, and a statement that flat
deserves to be pointed at rather than quietly rewritten. Three messages can
now reach you, each an answer to something you did seconds earlier: a code to
confirm your address, a code to set a new password, and a note telling you an
account on your address already exists when somebody tries to make a second
one. **Section 4** turns the old sentence's promise into an explicit
commitment — no marketing, no newsletter, no digest, and email is not a fifth
notification — so that what was a happy accident of how Tides was built
becomes something we have undertaken not to do.

**Third — a new company receives something of yours.** The mail is carried by
**Resend, Inc.**, described in the new **Section 6.6-bis** and added to
**Section 11**. It gets your address and the message, and nothing else: not
your name, not a word you wrote, not your mood, not your birth data, not your
location. It is the fifth sub-processor in this document and the first added
since RevenueCat. We have not verified which data region it sends from, so
**Section 6.6-bis** claims none and treats the United States as the resting
place — the same discipline Section 6.1-bis already applies to Apple.

**Fourth — one thing we now refuse to give you, and why.** **Section 8** has
always said that your Article 15 right reaches the plumbing the export button
does not, and that we will send it if you ask. That promise now has one
carve-out: we will not send you the hash of your own password. Handing it over
would give whoever holds the file something to work on offline, and it would
do that to you if the request had not really come from you. Section 8 says so
in the open rather than letting you find out by asking. The same section now
also names the one field in your export that is derived rather than stored —
`astrologyEnabled` reports whether the layer is *effective*, not the answer
you gave.

**Fifth — the astrology layer needs all three pieces of birth data, and
Section 3.3 had been saying otherwise.** Until this version, Section 3.3 said
that if you consented and left the time or the place blank, *"Tides still
computes what it can from what you gave it."* That was true when it was
written and stopped being true on **10 September 2026**, when the
partial-chart readings were retired. Since then, a missing birth time or an
unplaceable birth place has meant the layer reads **nothing** — the data sits
unread. The error ran in your favour: we were doing less than we had told you.
It was still a consent disclosure that misdescribed its own processing, which
is a defect whichever way it errs, and Section 3.3 now sets out the three
different acts that get confused here — a switch turned off, a required field
emptied, and the removal that is the actual withdrawal.

**Sixth — the optional questions are not switched on, and this document was
describing them as though they were.** **Section 3.2-bis** opened with *"we
sometimes offer"*; nobody has ever been offered them. The section now says at
the top that the feature is built and not offered, and its heading and the
summary bullet move to *may offer* — the register the **Terms of Use** had
right all along. **Nothing has been deleted**: the description, the lawful
bases and the **Article 9(2)(a)** explicit-consent statement all stay, because
the point of publishing them early is that you can read what the questions are
before the day they appear rather than after it. The section also now names
exactly how that permission would be withdrawn — by email, or by deleting
your account — because there is no control for it inside the app, and *withdraw*
should not be left to imply a button that does not exist.

**Seventh, and the smallest — two stale labels.** This document quoted the
Settings row **"Reading → What Tides writes back"**, which a copy pass
renamed; it now names the section, **Settings → Reading**, and not the row,
so that the next copy pass cannot make this document false. And **Section 5**
now discloses a retention limit we had not stated: an address typed into the
sign-up screen and never confirmed is held until we remove it by hand, because
the automatic purge for those rows does not exist yet.

**Why the second digit and not a third.** The rule at the end of this section
reserves a third digit for a correction that does not change what we collect,
who processes it, or what your rights are. This version changes all three
kinds of thing: a new category of data we hold, a new company that receives
something, and a channel we previously told you did not exist. It is
substantive, and the in-app notice described below is owed for it.

**Who this actually changes anything for.** If you sign in with Apple or
Google and never set a password, nothing new is collected about you and no
message is sent to you — the new processing begins only if you choose it. We
say that here rather than let a notice imply that something has been done to
everybody.

**What changed in 1.8.2.** Section 3.3 called the consent used for optional
birth data *explicit consent* while citing Article 6(1)(a) GDPR. Article
6(1)(a) calls this basis *consent*; the separate *explicit consent* threshold
appears in Article 9(2)(a) for special-category data. Birth data is not
described as special-category data here, so the extra word overstated the
basis and has been removed. Nothing about how consent is asked for, withdrawn
or recorded has changed. This is a third-digit correction and creates no new
in-app notice.

**What changed in 1.8.1.** Two descriptions were brought into line with the
app. Section 3.3 now names the personal planets, the social planets and the
modern ruler of the rising sign among the readings derived from the natal
chart. The questionnaire description now says that its original wording is
authored in the three languages Tides supports, rather than four, after the
Catalan interface was retired. A Catalan device or saved Catalan preference
now falls back to Spanish; historical content that was already generated in
Catalan keeps its original language label and is not relabelled as Spanish.

Neither correction changes what Tides collects, why it uses the data, where
it is stored, who receives it, how long it is kept or how you exercise your
rights. Under the rule at the end of this section, this is a third-digit
correction and does not create a new in-app notice.

**What changed in 1.8.** Two things, and they are one fact seen twice: *what*
a record we keep is, and *who* it is now kept for.

**First — the record itself, described here for the first time.** When Tides
writes your daily reading, it also keeps a short record of what that entry
was about: up to five keywords, one mood signal from a fixed list of
fourteen, up to three themes from a fixed list of twenty-two, and — where the
entry left something unfinished — a two-to-six-word label for it in your own
language, with one feeling word. **Section 3.7-bis** is new and describes it
in full: what is in it, whose account it happens on, how long it is kept, how
it is treated under Article 9, and the three different ways to stop it or
have it removed. **Sections 3.2 and 5** are amended to agree with it, and the
summary at the top of this document now names it.

**This is a worse failure than the one 1.5.1 corrected, and it should be
named as the worse one.** In 1.5.1 a section described the right processing
wrongly. Here there was no section. Section 3 sets out to list every category
of personal data we hold, and names the table each one sits in; a reader who
went through it end to end finished with a complete-looking list that was
missing an entry. Nothing anywhere in this document told you that Tides
derives anything from your writing and keeps it. **Article 13 GDPR** requires
us to tell you that when we collect it, not when you think to ask.

**It was findable, which makes it worse again.** Your export has carried a
`memoryFacts` block since the day these records started being written — every
one we hold for you, in full, with the entry each belongs to. Anyone who
exported their data could see the block; the section explaining it did not
exist. An export that shows you more than the policy admits is not
transparency, it is an accident.

**How long it stood.** The records have been written since **21 August
2026**, when the change reached our production server. Version **1.5.1**,
published on 27 August 2026, named the gap in its own closing paragraph and
deferred it by one version rather than closing it. The version that was to
carry it was never published; **1.7** skipped that number and said so. This
version is the first to describe the record — eleven days after the document
first admitted the description was missing. That is the plain sequence and
there is no better way to put it.

**What Section 3.2 now says, and what 1.7 had already done about it.**
Version 1.7 rewrote §3.2 to name the drawing on your **You** page as
profiling under **Article 4(4) GDPR**, and called it *a* picture we build
rather than the only one — deliberately, because it knew this record was
missing and said so in its own entry below. That was the right thing to do to
a sentence and the wrong thing to leave standing for two versions. §3.2 now
names the memory record beside the drawing, in the same terms, and points at
Section 3.7-bis. Nobody has to notice an indefinite article to learn that
something else exists.

**And a promise in the 1.7 entry that this version deliberately breaks.** The
1.7 entry said the missing description would publish "on its own, under its
own number and with its own in-app notice, rather than travel inside a
version whose job is to ask you for something new." It is travelling inside
another version. The reason is the second half of this one: on 6 September
the population that record is kept for went from a handful of accounts to all
of them, and the two facts cannot honestly be separated — one is *what* the
record is, the other is *who* it is now kept for. Publishing them a fortnight
apart would mean two notices about the same record, and the second would have
had to explain why the first did not mention a change it already knew about.
One notice, carrying both, is better for you to read, and worse for us only in
that it makes this entry longer.

**Second — Tides+ is switched off, and that widened who the record is kept
for.** On **6 September 2026** we switched Tides+ off: every account now has
the depth it holds, at no charge, with nothing to buy and no free days
granted at sign-up. **Section 3.11-bis** is new and describes that state. The
part of it that belongs in a privacy policy rather than in the Terms is this:
the record above, and the digest built from it that travels to OpenAI with
your daily reading, used to happen only on an account that had Tides+. Since
6 September they happen on every account where **AI reflections** is on.
Nothing about what is sent, what is kept, or who receives it changed — no new
field, no new company, no new country. What changed is how many people it
happens to, and that is squarely a change to what we process about you.
**Sections 3.11, 4, 6.4** and the summary at the top carry the pointers to
it, so that no section of this document says *Tides+ accounts only* without
saying, in the same place, that every account currently meets that condition.

**The order was wrong, and we are not going to present it as normal.** The
process at the end of this section says that when a change increases what we
process about you, we give you the option to delete your account **before**
the change takes effect. The change took effect on **6 September 2026**. This
document caught up on **7 September 2026**. For that day the behaviour ran
ahead of the document, and a version number published afterwards cannot make
the offer retroactive. What is available instead is available immediately:
the **AI reflections** switch stops any further record being written from the
moment you turn it off, **Section 3.7-bis** says how to have the existing
ones deleted without closing your account, and **Section 8** is the route to
both. Offering a "before it takes effect" window now, for something that took
effect the day before, would be theatre.

**Two corrections travelled with this version, and both make the true
position better for you rather than worse.** Section 6.4 said the sixty-day
batch that reads your older entries also runs "when you sign in and that
batch has not yet run". It does not. It is queued at two moments only — when
an account subscribes to Tides+, and once when a brand-new account is created,
where it finds nothing — so **no account that already existed on 6 September
2026 has had that batch run over its archive**, and while Tides+ is switched
off none can. And **Section 4** said that paying "changes what
you can see, not what we collect about you". That was inaccurate from the
first published version of this document, because having the Tides+ depth is
precisely what caused the record in Section 3.7-bis to be written. Section 4
now says what is true, and says what the commitment underneath it actually
is: no advertiser, no broker, no new recipient, ever.

**Two pieces of housekeeping.** The summary at the top said we keep "no
profile of you", flat, while §3.2 has said since 1.7 that the drawing on your
**You** page is profiling under Article 4(4). The summary now says what it
means — no *analytics* profile — and names the two things that are derived
from your entries and kept. And two sentences said a correction had been made
"until this version" when what they meant was version **1.5.1**. They had
carried forward unchanged through two versions and were, by 1.7.1, pointing
at the wrong document. They now name 1.5.1.

**Why the leading digit.** Read narrowly, the rule at the end of this section
would send the first half of this version to a third digit: it describes
processing that was already happening. But this section has already drawn the
line this change falls on. Of the seven changes in 1.2, the Sentry paragraphs
were treated as a correction because that section existed and
under-described; the geocoding recipients were treated as substantive because
the document had never named them, and the entry said so in terms — naming a
recipient for the first time is a change to who we share it with "whatever
the reason the name was missing." The same holds for a category of data we
generate and keep. The second half needs no argument at all: for most
accounts, 6 September began a disclosure to OpenAI and the storage of a
derived record that had not previously happened for them. So: **1.8**, and
the calm in-app notice.

**Two things Section 3.7-bis had to decide rather than assert.** The first:
the open-thread label is the one field that can carry your own words, and two
of the five fields are free text drawn from your free text — so the record is
treated as **Article 9** special-category data on the same footing as the
reflection it came from, and the open consent question in **Section 6.4-bis**
is stated as applying to it too rather than quietly left behind. Since 6
September that open question stands for every account rather than for a
handful. The second: the lawful basis is **Article 6(1)(b)**, the same as the
reading it serves — and Section 3.7-bis names the place where that reasoning
is weakest, which is that for an account with no Tides+ before 6 September,
the reason this processing began was a decision of ours about price.

**What changed in 1.7.1.** One correction, to **Section 3.2-bis**, and it is
the kind this document has had to make before: a passage that told you
something did not happen.

§3.2-bis said that declining the optional questions wrote nothing at all —
*"nothing about a refusal reaches our server in any form, not a row, not a
field, not a flag."* A refusal does reach our server, and it is written to a
field. Three of them, on your account: which of the two answers you gave,
when, and which version of the permission wording you were shown. §3.2-bis
now says what those fields are, why they exist, what lawful basis they rest
on, how long they are kept, that they are in your data export, and how to
object to them. The summary at the top of this document carried the same
claim in shorter form and is corrected too, and **Sections 5, 7 and 8** now
carry the retention line, the objection route and the erasure route.

*One thing this changes that is not merely wording.* §3.2-bis said there was
nothing here to object to under **Article 21**, because nothing here rested
on a legitimate interest. The decision record does rest on one — **Article
6(1)(f)**, our interest and yours in not asking you again for something you
have already declined — so **Article 21** is engaged and **Section 7** now
lists three legitimate-interest processings rather than two.

**How it got there, because how is worth writing down.** The sentence was
true on the morning it was written. Earlier that same day a refusal had been
recorded as a response row, that row was removed, and the paragraph was
rewritten to say so — correctly, at the time. Later the same day the decision
was given three fields of its own on your account, which is precisely a
field, and nobody read the new fields back against a paragraph written hours
earlier. Two changes on one day, each defensible on its own, and the document
was left describing the first and not the second.

**Nobody has been affected, and that is a fact about timing rather than a
defence.** The optional questions have never been switched on for any
account. No one has yet been in a position to decline them, and no decision
record exists for anybody. The correction is published ahead of the feature
it describes rather than after it, which is the only good thing to be said
about the sequence.

**Why a third digit rather than a leading one.** Under the rule at the end of
this section, this is a correction: it describes processing that was already
built and was described wrongly, and it changes nothing about what we
collect, who processes it, or what your rights are. The three fields existed
before this version and are unchanged by it. Your right to object under
Article 21 existed before this version too — §3.2-bis was simply wrong to say
it did not, and correcting a document that understated a right is not the
same as granting one. So: a third digit, and no in-app notice. We have set
the whole of it out here rather than summarised it, so that the absence of a
notice is not also an absence of an explanation.

**What changed in 1.7.** Tides now sometimes offers you a short set of
questions — six of them — about how you have been feeling lately, on the
**You** page. It is the first time Tides has asked you something about
yourself rather than kept what you chose to write, and the first processing
in this document that rests on **explicit consent under Article 9(2)(a)
GDPR**. It has a section of its own, **Section 3.2-bis**, and the in-app
notice described at the end of this section is owed for it.

*What the new section says.* Answering is optional, you can pass any
question, you can leave at any point, and leaving keeps nothing. There is no
score, no result and no rating; §3.2-bis sets out what "no score" means
precisely, including the one number that does exist — a count of how many of
the six you answered rather than passed, which cannot depend on which options
you chose. The answers are kept on our server in the European Union and
**never reach OpenAI or any other AI provider, on any path**. They are shared
with nobody, are never in a widget or on the share card, and never become a
notification. They do not outlive your account, and if you want them gone
sooner you can ask us: we delete them rather than hide them. **Sections 4, 5,
7 and 8** carry the matching promise, the retention line, the rights and the
route.

*What is written down if you say no.* A refusal produces no answers — there
are none — but it does produce a record of the decision itself, so that the
refusal can be honoured rather than forgotten. We name that here rather than
leave it to be inferred, because *"nothing is written down unless you
finish"* would otherwise read as a promise about your **answers** alone.
**Section 3.2-bis** sets out what that record holds, why we keep it, what it
rests on, and how to object to it. *This paragraph asserted the opposite when
1.7 was published; the 1.7.1 entry above explains how, and what it says
now.*

**A sentence in Section 3.2 has been replaced, and it needed to be.** Until
this version §3.2 said, in bold, *"We do not profile you."* Read plainly that
was too wide — and it was too wide before this release, not because of it.
The **You** page draws a picture of you, automatically, from your own
check-ins, and now also from these answers if you give them. Under **Article
4(4) GDPR** that is profiling. The honest thing is to call it profiling and
then say exactly what it is and is not: made for you, shown to you, shown to
nobody else, and deciding nothing — so **not** an automated decision under
**Article 22 GDPR**. §3.2 now says that. Everything the old sentence was
carrying is still there and still true: no profiling for analytics or
advertising, no picture of you sold or used to decide anything, and no health
inferences beyond the one narrow safety check in **Section 6.4-bis**.

**A correction that was owed regardless of any of this — Section 10.** §10
said *"The onboarding date-of-birth field is the gate."* Tides has no such
gate. The onboarding wheel will not accept a year that would make you younger
than 13, but **that screen can be skipped**, so a birth date is something you
choose to give us rather than something we check. A sentence describing a
control we do not have is wrong in the harmful direction, so §10 now says
what actually exists. Nothing about the minimum age changed: it is still 13,
and the Spanish note about 14 is unchanged.

**A number this version skips, and a debt it does not clear.** There is no
published version 1.6. Version 1.5.1 said the next version would describe the
short record we keep, on Tides+ accounts, of what each of your entries was
about — the record the Tides+ memory digest in **Section 6.4** is built from.
This is the next version, and it does not describe it. That description is
written and not yet published; it will publish on its own, under its own
number and with its own in-app notice, rather than travel inside a version
whose job is to ask you for something new. We would rather say that plainly
than let a skipped number imply nothing is missing — and it is the reason the
replacement sentence in §3.2 names the drawing on **You** as *a* picture we
build rather than as the only one.

**Is this substantive?** Yes, under the rule at the end of this section:
something new is collected, from you, on a lawful basis this document did not
previously rely on. So the leading digits move, the in-app notice is shown,
and **Delete account** in Settings is available to you before the change
takes effect, as it always is.

**What changed in 1.5.1.** One correction, and it is the worst kind this
document has had to make: a section that told you something did not happen,
while it was happening.

**Section 6.4** said that your free-text reflection sentence was **the only
thing** we send to OpenAI, and then denied three things by name — your mood
descriptor, your intensity, and your sky context. All three were being sent.
So were the date of the entry and the weather figures measured around you.
On a Tides+ account, so was a short digest of your previous thirty days,
built from your own entries; and the weekly reflection has always sent the
whole week's entries, reflections included, in a single call. The summary at
the top of this document carried the same claim in shorter form, and the
**Transfer Impact Assessment** paragraph in the same section rested part of
its reasoning on it.

**How long it stood, and how it got there.** The sentence has been in every
published version of this document since **1.0** on 28 July 2026 — a month —
and in the draft it grew from since 26 June 2026. What makes it worse rather
than better is that it is a regression: the first draft of Section 6.4, from
20 May 2026, listed the date, the intensity label, the descriptor, the
reflection and the sky context correctly. That accurate list was replaced by
the denial when the section was rewritten to describe the safety check, and
nothing about what the app sends changed on that day. The description got
worse while the practice stayed the same. This section says elsewhere that a
claim of exhaustiveness that is not exhaustive is worse than no claim at
all; this one was also wrong about specifics, which is worse again.

**What Section 6.4 says now.** It lists each call to OpenAI separately —
the daily reading, the daily reading when you leave the reflection empty,
the weekly reflection, the Tides+ memory digest and the call that builds it,
the weekly horoscope and natal story, and the safety check — and states for
each what it sends. Making one sentence cover all of them is what produced
the error, so there is no longer one sentence.

**The part that was true stays true, and it is the part that matters most.**
Your name, your email address, your Google or Apple account identifier, your
location **coordinates**, and your birth **date, time and place** do not
cross the border. What crosses are values *derived* from your location and
your birth data — a temperature, a sign name — never the coordinates or the
birth details themselves. The Transfer Impact Assessment paragraph now
states the safeguard as what it actually is: minimisation to a defined set
that carries no direct identifier, rather than a claim that only one field
is sent. It also now names the limit of that safeguard, which it should
always have named — your reflection is your own free writing, and we cannot
promise the text never identifies you. We can promise we never add anything
that does.

**Section 6.4-bis** described the safety check as sending "exactly what the
insight call already sends." That was a true sentence about a false premise;
it now says "a subset of." The safety check itself is unchanged and still
sends the reflection text and nothing else.

**A second sentence, in the summary at the top, was too wide.** It said that
when the **AI reflections** toggle is off, *nothing* is sent to OpenAI. Your
weekly horoscope and your natal story are written by OpenAI as well, from
your chart rather than from your entries, and it is the **Astrology** switch
that stops those, not this toggle — they carry nothing you wrote. The summary
now states the toggle's promise as the one we can keep: turn it off, and
nothing you write is sent. **Section 6.4** already said it that way, and it
is now true of every path — including the weekly reflection, which until this
release was still being written for accounts that had turned the toggle off.
That was a fault in what the app did, not only in what this document said, and
it was fixed in the same release that publishes this entry.

**A third, smaller correction in the same version.** **Section 3.3** said the
**Astrology** switch appears *once you have birth data on your account*. It
appears either way — **Settings → Birth data** carries it whether or not you
have given us anything. The switch was always more available than we described,
never less, which is the harmless direction for that kind of error; it is
corrected here because a sentence that implies a gate we do not have is still a
sentence that is not true.

Under the rule at the end of this section, this is a correction: the
recipient is unchanged, nothing further is collected, no lawful basis moves,
and your rights and controls are exactly what they were — the same **AI
reflections** switch in **Settings → Your data** stops all of it. So: a
third digit, and no in-app notice. We are aware that "no notice" is a thin
answer to having denied three things by name for a month, and we are not
going to dress it up as anything else. The remedy for a document that said
something untrue is a document that says the true thing plainly, which is
what Section 6.4 now does.

**One thing this correction does not finish.** The Tides+ memory digest
described above is built from a small record we keep for each of your
entries, and this document does not yet describe keeping it. That is a gap
about what we store, not about who receives it, and it is being written for
the next version — which will carry an in-app notice, because a new thing we
store is exactly what the rule below treats as substantive.

**What changed in 1.5.** Tides can now tell you one thing about everyone who
uses it at once: what the sky is doing where Tides' users are — *"most of
Tides is under a clear sky."* It is the first thing in the app built from more
than one person's data, and your saved location is one of the locations
counted to produce it, so it gets a version of its own and the notice
described below.

*What it is.* Once every half hour, our server places every account that has
a saved location into a grid square roughly 55 kilometres across, counts the
accounts in each square, takes the forty busiest, and asks Open-Meteo for the
weather at **the centre point** of each of those squares — a fixed position on
a grid, not anybody's coordinate. The result is one condition word, one
quantifier, and a timestamp. **Section 3.4** now describes the whole mechanism
rather than summarising it, including the three floors below which we say
nothing at all: fewer than **30** located accounts, fewer than **three**
occupied squares, or sampled squares holding under **70%** of located
accounts.

*What it is not.* It reads your saved place and nothing else — not your
entries, your mood, your reflection, your birth data, your insights, or
whether you have ever checked in. It renders no name, no city, no coordinate,
no count and no percentage, and it is the same sentence for every reader.
**Section 4** now says so where it makes the no-social-features promise,
because that promise should be read next to the one place where Tides speaks
about more than one person. **The promise itself is untouched: there is still
no way for another user to see what you wrote.**

*The legal basis is new, and so is the right that comes with it.* This is the
first processing in Tides to rest on **Article 6(1)(f) GDPR — legitimate
interests** for something you can see, rather than for crash reporting. That
brings **Article 21(1)** with it: you can object, and we have a route. Write
to `hello@example.com` and we will leave your account out of the count
from the next half-hourly calculation. **There is no switch for this in
Settings**, and Section 3.4 says so in those words rather than implying one
exists. A written legitimate interests assessment sits behind the basis and is
yours on request. **Section 7** now names this alongside Sentry in the
right-to-object bullet, **Section 7.1** sets out how this reads under Brazil's
LGPD, **Section 5** records what is and is not retained, and **Section 6.5**
and **Section 11** describe the second kind of request our server now makes to
Open-Meteo.

**Why the leading digit.** No earlier version of this document could have
described this, because it did not exist: it is new processing, on a lawful
basis this document had not previously relied on for anything visible, with a
new data subject right attached. That is not a description catching up with
practice, which is what the rule at the end of this section routes to a third
digit. **1.5**, and the calm in-app notice described below. It does not carry
the advance option to delete your account first: that option is for changes
that ask more of you, and this one asks nothing new of you — it adds no field,
collects nothing further, and takes a coordinate you had already given us for
the sky context under your entries and reads it once more, coarsely, without
your name attached.

**What changed in 1.4.1.** One correction. Every section that named the
astrology surface called it the **Notice screen**. That is the name of the
tab you tap to get there — it still reads **Notice** at the bottom of the
app — but the screen's own title, the one printed at the top once you have
opened it, reads **Echoes**. This document is about what is on that screen,
not about the tab that leads to it, so it now says **Echoes** everywhere it
previously said **Notice**: **Sections 3.3** (twice), **3.5**, **3.7**, and
this section's own 1.3.2 entry below, which used the same wrong name while
correcting a different one. This changes nothing about what we collect, who
processes it, how long we keep it, or your rights. Under the rule at the
end of this section, that makes it a correction: a third digit, and no
in-app notice.

**What changed in 1.4.** Astrology is now something you choose, not
something Tides simply does if you happen to fill in three fields, and
the withdrawal this document has promised since version 1.0 now actually
works. Three things changed.

*First, onboarding now asks before it collects.* A screen between your name
and your date of birth asks directly whether you want the sky read for you,
with two answers — "Read my sky" or "Skip astrology for now." A user who
answers "Skip astrology for now" is never shown the birth-date, birth-time,
or birth-place screens at all, and Tides collects none of that data for
them. This is new: every version of this document before this one described
birth data as optional in the sense that you could leave the fields blank
once you reached them; none of them described a screen that asks first, in
one deliberate step, whether to show you those fields at all. **Section
3.3** describes it, and the In-short summary now mentions it.

*Second, the astrology layer can now be turned off without deleting
anything, and this document has never previously described a mode like
that.* Settings carries a new **Astrology** switch. Off, it hides every
astrology-flavoured surface in the app; it does not touch the birth
data, the chart, or the natal-story text sitting behind it, and this
document now says so in as many words, because a reader who assumed
"off" meant "gone" would have been relying on an assumption we had never
corrected. **Section 3.3** and **Section 5** both state the distinction
between hiding and deleting explicitly, for the first time.

*Third, and the one this document has owed you since it was first
published: the withdrawal path in Section 3.3 now exists.* Every version
of this policy before this one said you could withdraw consent "by
clearing the birth fields in Settings, which deletes the data from our
database." That sentence described a control that did not exist — the
birth-date and birth-place fields locked once set, and nothing in
Settings could clear them. We are not aware of anyone who relied on that
sentence and was unable to act on it, but we cannot rule it out, and
either way the sentence was false for as long as it was published.
Settings now carries a **Remove birth details** control — a
press-and-hold action, held down on purpose so it cannot be triggered by
accident — that clears your birth date, birth time, birth place and its
coordinates, deletes the natal chart, and deletes the natal-story text
generated from that chart, all in the same action, immediately, and
irreversibly. **Section 3.3** now describes exactly what this does and
does not touch, rather than the one sentence it used to be. **Section
3.7**, **Section 5**, and **Section 8** are each updated to keep the rest
of the document consistent with it.

**Why the leading digit.** None of these three is a description catching
up with processing that was already happening — the standard this
section holds a correction to. The onboarding choice and the Astrology
switch are new practices with nothing to correct: no version of this
document could have described them earlier, because they did not exist.
The Remove birth details control is not a corrected description of an
existing control either; it is a control that now exists where none did,
closing a gap this document should not have had open as long as it did.
Under the rule at the end of this section, a leading-digit version and
the in-app notice are what a change like that gets, and it does not
matter that two of the three changes give you more choice rather than
less. **1.4**, and the notice described below.

**What this version does not do.** It does not change who receives your
data, and it does not add or remove a sub-processor — **Section 6** is
untouched. It does not change what happens to the rest of your account:
your entries, your reflections, your weather and sky context, and any
weekly horoscope you had already read all stay exactly where they were,
whichever of the three new controls you use. And it does not increase
what Tides processes about anyone — if anything, a user who declines
astrology at onboarding now has Tides collect less about them than every
previous version of this app collected by default. Under step 3 of the
process at the end of this section, that means this version carries the
calm in-app notice but not the advance option to delete your account
before it takes effect; that option is for changes that ask more of you,
and this one does not.

**What changed in 1.3.2.** Four corrections, grouped below — the third of
them covers three separate names. None of them changes what we collect, who
receives it, how long we keep it, or your rights.

*First, one reference to the other document still used its old name.*
**Section 3.11** described the fourteen free days of Tides+ as being set out
in the *Terms of Service*. That document has been called the **Terms of Use**
since version 1.3 of this policy, and Section 3.11 now calls it that. The
older entries in this section keep the old name, as the note in 1.3 below
says: where you read *Terms of Service* there, it means the same document.

*Second, the opening sentence of Section 6.7 contradicted the opening of
Section 6.* Version 1.3 stopped describing the two sign-in providers and
Open-Meteo as sub-processors, because we hold no data processing agreement
with any of them and can give none of them instructions. Section 6.7 — the
entry whose whole purpose is to explain that distinction — still began by
saying that everything in 6.1 to 6.6 *is* a sub-processor. It now names the
four that are (**Railway**, **Sentry**, **OpenAI** and **RevenueCat**) and
repeats that the others are not. **Section 11** opened its list the same way
and now says *recipients*, which is what that list actually contains. This
corrects two stale sentences; the characterisation itself changed in 1.3 and
is unchanged here.

*Third, three things in the app were named as they are not.* **Section 8**
called the account-deletion control *"Delete my account"*; the button says
**Delete account**. **Sections 3.3, 3.4 and 11** called the button that
reads where you are *"use my current location"*; it says **Use my location**.
**Section 3.5** referred to an *"Insights surface"*; there is no screen by
that name — the weather patterns it describes are shown on the **Echoes**
screen, which is what Section 3.5 now says. Each of the three describes the
same control it always did; only the name we gave it was wrong, and a name
you cannot find on your screen is not a description you can act on.

*Fourth, the entry for 1.3.1 below miscounted its own corrections.* It said
the wrong toggle name appeared in seven places and then listed five. Both
numbers were right about different things: seven occurrences, spread across
five sections, because Section 6.4-bis carried three of them. The entry now
says so.

Under the rule at the end of this section, all four are corrections: a third
digit, and no in-app notice.

**What changed in 1.3.1.** In seven places, this policy named the control
that turns AI reflections off as a toggle called *"Disable AI reflections"*.
No control by that name exists, and someone looking for one would not have
found it. The control that ships is called **AI reflections**; it sits in
**Settings**, under **Your data**; and it is on by default, so you switch it
*off* rather than switching something on to disable it. Those seven
occurrences sit in five places — the summary at the top, **Section 3.2**,
**Section 6.4**, **Section 6.4-bis** (which carried three of the seven) and
**Section 7.1** — and all of them now name the control as it appears
on your screen. This changes nothing about what we collect, who processes it, how
long we keep it, or your rights, and nothing about the Article 9 and Article
33 LGPD positions those sections set out — the control described was always
the real one, and only its name and location were stated wrongly. Under the
rule at the end of this section that makes it a correction: a third digit,
and no in-app notice.

**What changed in 1.3.** Tides now offers a second way to sign in. On iPhone
you can use **Sign in with Apple** as well as Google Sign-In; on Android
nothing changes, and Google Sign-In remains the only option there. Every
version of this document before this one said, in one place as an
affirmative promise, that *"sign in is Google Sign-In only"*. That sentence
becomes false the day this ships, and this version is the release that makes
the document true again. Five things follow from it.

*First, Section 3.1 is rewritten around two providers rather than one.* It
now says which identifier we hold for each, what each provider gives us, and
— for Apple — three things that have no equivalent on the Google side. **Hide
My Email**: if you choose it, Apple gives Tides a private relay address
ending `@privaterelay.appleid.com` and we never learn your real address; what
that means in practice, including what happens if you later switch the relay
off, is set out there. **The name Apple gives once**: Apple returns your name
at the very first authorization and never again, so a name Tides holds can
never be refreshed from Apple, and your own edit in Settings is the only
route to correcting it — which is a fact about your **Article 16** right and
is stated as one. **The Apple identifier itself**: it is stable but scoped to
this developer's apps, so it is not a cross-app identifier and cannot be used
to find you anywhere else. It also names the two small things Apple sign-in
keeps **on your phone and nowhere else** — your Apple identifier, and the
once-given name held briefly so that a failed sign-in does not lose it — and
the check they exist for: if you remove Tides in *Settings → your name →
Sign in with Apple*, Tides signs you out on the device rather than resting on
permission you have withdrawn. **Section 5** lists both alongside the other
device-only items.

*Second, and most deserving of your attention: we now hold a credential, not
just an identifier.* Apple requires an app that offers Sign in with Apple and
in-app account deletion to tell Apple to revoke your authorization when you
delete your account, and the token that permits that can only be obtained at
sign-in. So we obtain it at your first Apple sign-in and keep it until you
delete. **Section 3.1** describes it at length because it is the only thing
in our database that has power rather than meaning: what it can do, what it
cannot, that its only use is revocation, that it is stored **unhashed and not
separately encrypted** — it must be replayable to Apple, and a hash cannot be
replayed — that it is destroyed with your account, and that if Apple's
revocation call fails your deletion goes ahead regardless. Its lawful basis
is **Article 6(1)(f)** legitimate interest, and the balancing test is written
out rather than asserted. **Section 9** now carries the same exception, so
that the sentence promising every refresh token is hashed does not stand as
if it covered this one.

*Third, Apple is added as an identity recipient — and Google's own label is
corrected in the same breath.* There is a new **Section 6.1-bis** for Apple,
and it declines to call Apple a sub-processor for the same reason **Section
6.7** already declines to call it one for geocoding: we hold no data
processing agreement with Apple for sign-in, give it no instructions, and
cannot require deletion. That reasoning applies just as squarely to Google
Sign-In, which earlier versions of this policy did call a sub-processor. Two
identical relationships cannot wear different labels in adjacent
subsections, so the opening of **Section 6** and the glossary in **Section
14** now describe both as recipients and controllers in their own right.
**Nothing about what either company receives has changed** — this is the name
of a relationship being corrected downward, toward the description that
claims less for us.

*Fourth, the transfer position is stated as a gap rather than papered over.*
**Section 11** now names the two requests our server makes to Apple that
relate to you — the authorization-code exchange at first sign-in, and the
revocation call at deletion. We hold no Standard Contractual Clauses with
Apple for either, and we have not been able to confirm for ourselves whether
Apple Inc. is certified under the EU–US Data Privacy Framework, so we assert
nothing. This is the same line we held for Apple in the geocoding entry and
we are holding it here: an unverified safeguard is worse than a named gap,
because you can act on a named gap. On iPhone, Google Sign-In is the
alternative, and Google's certification is confirmed.

*Fifth, several claims elsewhere in the document had quietly become
platform-specific and are now correct.* The **"no biometric data"** entry in
**Section 3.12** no longer says sign-in is Google-only, and it now says
exactly what happens when you complete Sign in with Apple with Face ID:
the match runs on your phone against Apple's own system, no biometric
reaches Apple's servers or ours, and what reaches us is a signed token and
nothing else. **Section 3.8** distinguishes the two different things now
called a refresh token. **Section 5** gives the Apple revocation token its own
retention line, because its retention has a shape none of the others has.
**Section 8** now says what the export button does *not* contain — the
sign-in identifiers, the revocation token, your sessions, the billing
ledger — and that your **Article 15** right reaches them anyway, by email.
**Section 6.8** is new, and exists because Apple now appears in this document
in four unrelated roles and a reader deserves one place that separates them.

*And one thing that is only a name.* Our other document, the one this policy
keeps referring you to, is now called the **Terms of Use** rather than the
*Terms of Service*. Same contract, same numbering, nothing in it changed by
being renamed; the App Store's rules call it that and the app now calls it
that everywhere. Where an older entry below says *Terms of Service*, it means
the same document.

**Why the leading digit.** This is not a correction of how something was
described. A second identity provider is a new **recipient** of your personal
data, and the revocation token is a new **category** of data held — a
credential, on a lawful basis this document had not previously used for
anything on your account. Under the rule at the end of this section, either
alone is substantive. So: **1.3**, and the notice described next.

**The notice 1.3 owes, and the two before it.** Under the process at
the end of this section, a substantive change is announced with a calm notice
in the app the next time you open it. Three versions of this policy have
accumulated that obligation — **1.1** (the notification defaults, and the
weekly-horoscope share card), **1.2** (iPhone precise location, and the
Sentry and geocoding disclosures), and **1.3** — together with version
**1.2** of the Terms of Use. Until now Tides had no mechanism capable of
showing any of them, and earlier drafts of this section said so, accurately,
and left the debt on the record.

That is being resolved in the release that carries this version. **We are not
publishing this version into an app that cannot show the notice**: the policy
and the mechanism travel together, and the notice names each outstanding
version and what changed in it, in one note rather than four or none. If your
copy of the app has not yet updated to that release, you may read this text
here before you see the notice there; the notice is still owed to you and you
will still get it.

Two things about it we would rather say than have you infer. **First, it is
late.** The 1.1 notice in particular has been owed since that version was
published, and delivering it now does not make it timely — it makes it
delivered. We are not going to describe a debt paid late as a debt paid on
time. **Second, the notice is a pointer, not a substitute.** It is shown once,
it can be dismissed, and it does not come back; what makes that acceptable is
that every fact it points at is permanently here, in this section, in a
numbered version history that does not expire and is not behind a dismiss
button. If this section were ever allowed to go stale, the notice would stop
being lawful — which is why a version of this policy without an entry here is
not a thing we will publish.

**What changed in 1.2.** Tides is being prepared for the App Store, and this
version makes the document true of both phones rather than only one. Seven
things changed. The first four came out of the App Store work; the last three
came out of re-reading the app's own code afterwards, and two of them are gaps
this document should not have had.

*First, location precision is now stated per platform* (**Section 3.4**, and
the lines that depend on it in the summary at the top and in **Section
3.5**). Earlier versions said Tides collects only an approximate location.
That is true on Android, where the app blocks the precise-location
permission and can only ever be handed a coarse position, and it was true there when this was written; Android has since declared the precise-location permission too, and **Section 3.4** now states precision for both phones. It is **not** true on iPhone, where the coordinate is as precise as
iOS reports it. We considered asking iOS for a deliberately reduced-accuracy
position and decided against it, for the reason set out in Section 3.4 — it
would have made the weather quietly stop resolving for some people — and
Apple's App Store privacy label declares Precise Location accordingly. A
policy that contradicted the app's own store label would have been worse
than either statement on its own. What has not changed, on either platform,
is that Tides reads your location only in the foreground and never in the
background.

*Second, the Sentry section now describes performance measurement, and
describes breadcrumbs accurately* (**Section 3.10**, and **Section 6.3**).
The app has always been configured with a performance-tracing sample rate
that earlier versions of this policy never mentioned, and the description of
what a crash report's breadcrumb trail contains was wrong: it gave screen
names as the example, where the trail is in fact made of the network
requests the app sent and its own diagnostic messages. Section 3.10 now sets
out what those requests reveal — including the two web addresses that carry
the identifier of an entry, though never its contents — and is candid that
the tracing setting, while switched on, has no instrumentation behind it in
the current build and so is largely idle. It describes processing and a
configuration that were already there, and it is one of the two changes in this
version that concern people using Tides today — the fifth, below, is the other.

*Third, the flat claim "we do not run analytics" has been scoped rather than
dropped* (the summary at the top, and **Section 3.12**). What is true, and
remains a real difference between Tides and most of what sits beside it, is
that there is no product-analytics library in Tides: no event tracking, no
funnels, no profile of how you use the app. What was misleading is that
Apple's App Store label files anonymous crash and performance data under a
purpose Apple itself calls *Analytics* — so a reader comparing document to
label would have found the policy denying a word the label uses. Both places
now state the rule and name the single exception.

*Fourth, the document no longer speaks only Android.* The Android Keystore
is now the Keystore or the Keychain, depending on your phone; the
advertising-identifier paragraph now also states, affirmatively, that Tides
never requests the IDFA and never shows Apple's App Tracking Transparency
prompt; "the Android manifest" has become the permissions each platform
declares, both of which are listed; and Tides+ is now bought through the App
Store or Google Play, with Apple and Google each the merchant of record on
their own platform. At 1.2 Apple appeared in this document in three roles,
not two: distributor, merchant of record for a Tides+ purchase, and — the one
that has nothing to do with the store — the operator of the geocoder your
iPhone uses to turn a coordinate into a place name, which is the fifth change
below. Version 1.3 adds a fourth, Apple as an identity provider, and
**Section 6.8** now holds the whole list in one place. Apple is not a
sub-processor of your Tides data in any of the four, and **Sections 6.7 and
6.1-bis** explain why the geocoding and sign-in roles are listed apart from
the sub-processors rather than among them.

*Fifth, we now name who turns your coordinate into a place name* (**Section
3.4**, a new **Section 6.7**, **Section 11**, and the glossary in **Section
14**). This is the change in this version we are least comfortable to be making
this late. Tides has always needed a city name to put under your entry, and has
always obtained one the way apps do — by asking the phone's own operating
system, which performs the lookup over the network, sending the coordinate to
Apple on iPhone or, on Android phones carrying Google Play Services, to Google.
**No version of this policy before this one mentioned it.** Nothing about the
app has changed; what has changed is that the fact is now written down, along
with what is sent, what we keep of the answer (one name), how rarely it
happens, and how to prevent it. On Android this has been live all along.

*Sixth, Section 6.5 no longer says Open-Meteo receives "latitude and longitude
only."* That was true of the weather lookup, which our server makes. It was not
true of the place search, which your phone makes: when you look up a place by
typing it — your current location, or the town you were born in — the text you
type and your interface language go to Open-Meteo's search API. A claim of
exhaustiveness that is not exhaustive is worse than no claim at all,
particularly when the text in question is somebody's search for their birth
place. **Sections 3.3 and 6.5** now describe the two flows separately.

*Seventh, the home-screen widget is described* (**Section 3.2**). Nothing about
it is collected or sent — it is drawn on your device, from data you already
gave us, and it makes no network request — but a widget does put today's mood on
a surface other people can see over your shoulder. That is worth a paragraph in
a privacy policy rather than nothing.

**Why the leading digit rather than a third one.** Two of the first four changes
are corrections in the sense this section defines. The Sentry disclosure
describes processing that was already happening but was described
incompletely — the example this section gives by name. The analytics wording
fixes a claim that was too broad for an unchanged set of facts. On their own
those two would have been 1.1.3. The location change is not of that kind: on
iPhone, Tides receives a precise coordinate where on Android it can only ever
receive an approximate one, and that is a change in what we collect, not in
how we described it. A single pass takes a single version number and the
higher class governs, so this is **1.2**.

**Why the last three were folded in rather than given a number of their own.**
They were drafted after 1.2 was written but before any 1.2 had been published —
nobody has read a 1.2 that lacks them. Rather than publish a version and
correct it in the same week, we folded them in and rewrote this entry to
describe all seven. A version number exists so that a text a reader has seen can
be referred to afterwards; a number no reader ever reached has nothing to
preserve. On the substance: two of the three are corrections in the sense this
section defines — descriptions that were incomplete (the widget) or wrong
(Open-Meteo) about processing that was already happening. The fifth is not.
Naming a recipient for the first time is a change to *who we share it with*,
which this section treats as substantive whatever the reason the name was
missing; had 1.2 already been out, it would have carried a version of its own.
Folding it in makes 1.2 a larger substantive version, not a smaller one, and it
does not shorten what is owed below.

**1.2 owed you an in-app notice, and it is one of the three the notice
described above finally delivers.** When 1.2 was drafted, Tides had no
mechanism capable of showing a notice at all, and this paragraph said so.
Of the seven changes, the ones that made the debt real were the geocoding
paragraphs: they concern people using Tides on Android today, they named two
recipients this document had never named, and the only reason they read as a
correction rather than as a new practice is that they should have been
written down earlier. The Sentry paragraphs correct a description without
adding to what is collected; the precise-location paragraph describes a phone
on which nobody was yet using Tides, and it first applies to you at the moment
you install Tides on an iPhone and grant it location permission — a moment at
which iOS asks you directly, and at which you can refuse, or grant it without
precision. None of that made the notice unowed. It was owed then and it is
delivered late.

**What changed in 1.1.2.** Three descriptions of the Tides+ free period
were corrected. Earlier versions described Tides+ as sold through Google
Play "with a free trial" (**Sections 3.11** and **4**). There is no store
trial: the fourteen free days every new account receives are granted by us
at sign-up and involve no purchase and no billing data at all, as the
Terms of Service now set out in **Section 3-bis.4**. **Section 3.11** and
**Section 6.6** now describe the subscription period type accordingly, and
**Section 3.12** no longer says RevenueCat shows us how many trials are
active. **This changes nothing about what we collect, who processes it,
how long we keep it, or your rights** — the billing data in **Section
3.11** is unchanged. Under the rule at the end of this section that makes
it a correction rather than a substantive change: a third digit, and no
in-app notice. The corresponding change in the Terms of Service (version
**1.2**) *is* substantive, because it concerns money and your right of
withdrawal.

**What changed in 1.1.1.** The contact address for the controller, in
every place it appears in this document, is now `hello@example.com`.
Nothing else changed: not what we collect, not who processes it, not how
long we keep it, and not your rights. Under the rule at the end of this
section, that makes it a correction rather than a substantive change — a
third digit, and no in-app notice.

**What changed in 1.1.** That version is substantive, not editorial: it
changes the default state of the four notification toggles described in
**Section 3.9**, and it describes, for the first time, the on-device
weekly-horoscope share card in **Section 3.13**. Both changes are covered
by the process below — one calm in-app notice, summarising both, is what
you will see.

When we change this policy in a way that affects what we collect, who
we share it with, or what your rights are, we will:

1. Update the version number and the **last updated** date.
2. Show you, in the app, a calm screen summarising what changed, with
   **Accept** and **Not now**. A version of Tides released before the
   change cannot show it; you are asked the first time you open one that
   can.
3. Ask you to accept the change on that screen. Using Tides is not taken
   as accepting it.
4. Give you the option to delete your account before the change takes
   effect for you. If you choose **Not now**, you can keep reading your
   journal, export it and delete your account for 30 days, after which your
   account is deleted (**Section 2-bis**).

Until version 1.12 this list had three steps: a notice, and the option to
delete your account. Version 1.12 added the choice to accept, and the 30
days after **Not now**.

Editorial changes, and corrections that fix an inaccurate description
without changing what we actually collect, who processes it, or what your
rights are (typo fixes, wording clarifications, correcting the stated
legal safeguard a sub-processor provides, or describing processing that was
already happening but was described incompletely), update the **last
updated** date without a substantive version change and without an in-app
notice. So that every published text still has its own reference, such a
correction adds or increments a third digit — 1.0 becomes 1.0.1 — while the
leading digits continue to record the substance of the policy, which has
not changed.

---

## 13. Contact

- **Privacy questions:** `hello@example.com`
- **Controller:** Tiago Oliver Pinheiro Oliveira, Spain
- **Postal address:** Carrer Provença 60, 08901 Hospitalet de Llobregat, Barcelona, Spain
- **Supervisory authority:** [AEPD](https://www.aepd.es), C/ Jorge Juan, 6,
  28001 Madrid, Spain

---

## 14. A short glossary

- **Personal data.** Any information that identifies you, or could
  identify you when combined with other data. Your email is personal
  data. Your mood entry is personal data.
- **Controller.** The party that decides why and how personal data is
  processed. For Tides, that is Tiago Oliver Pinheiro Oliveira.
- **Processor / sub-processor.** A party that processes personal data
  on the controller's behalf, under the controller's instructions, under a
  contract that says so. **Railway, Sentry, OpenAI, RevenueCat and Resend** are the sub-processors for Tides.
- **Recipient.** Anyone your personal data is disclosed to — a wider group
  than the sub-processors, because a recipient need not be acting on our
  instructions. Tides has four: **Google and Apple as sign-in providers**
  (**Sections 6.1 and 6.1-bis**), **Open-Meteo** (**Section 6.5**), and
  **Apple and Google again** when your phone turns a coordinate into a place
  name (**Sections 3.4 and 6.7**). We name them as recipients rather than as
  sub-processors because none of those steps is performed on our
  instructions or under a data processing agreement with us — and calling
  them sub-processors would claim a protection for you that we have not
  obtained.
- **Lawful basis.** The legal ground under Article 6 GDPR that justifies
  a given processing activity. The four we rely on are: consent
  (Art. 6(1)(a)), performance of a contract (Art. 6(1)(b)), a legal
  obligation (Art. 6(1)(c)), used only for the record of what you accepted
  (**Section 2-bis**), and legitimate interest (Art. 6(1)(f)).
- **Explicit consent (Article 9(2)(a) GDPR).** For data concerning health,
  Article 9 requires a condition on top of the lawful basis. For your
  journal, AI readings and *What Tides notices*, the one we rely on is
  your explicit consent (**Section 2-bis**).
- **Data subject rights.** The rights set out in Articles 15–22 GDPR.
  See **Section 7**.
