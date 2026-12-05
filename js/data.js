/* ============================================================
   Pawlit (포우릿) — content: sample companions, breed styles, i18n
   All sample data is fictional. No personal information.
   ============================================================ */
window.RH = window.RH || {};

/* the brand in one place, so every sheet, poster and meta line agrees */
RH.BRAND = {
  ko: '포우릿',
  en: 'Pawlit',
  mark: '🐾',
  tagline: {
    ko: '무지개 다리 너머, 작은 불빛',
    en: 'a small light beyond the bridge'
  },
  support: 'saemi8007@gmail.com',
  site: 'https://pawlit.kr/'
};

RH.I18N = {
  en: {
    'brand.name': 'Pawlit',
    'brand.en': 'Pawlit',
    'brand.tag': 'a small light beyond the bridge',
    'brand.home': 'a memorial home for pet families',
    'type.normal': 'Normal',
    'type.large': 'Large',
    'type.xlarge': 'Extra large',
    'type.aria': 'Text size: {size}',
    'type.changed': 'Text size: {size}.',
    'pat.rest': 'a quiet pat',
    'pat.button': 'a quiet pat',
    'pat.who': 'a guardian',
    'pat.toast': 'Your quiet pat reached {name}.',
    'pat.restToast': 'Your quiet pat is with them.',
    'pat.already': 'You already sat beside this heart today.',
    'pat.line1': 'It is all right to feel it again today. I am sitting here with you.',
    'pat.line2': 'You can walk as slowly as you need. I will wait here.',
    'pat.line3': 'The love you gave reached them — I know it did.',
    'rest.warmth': '{n} guardians shared their hearts here today · {c} candles lit',
    'relay.warmth': '{n} guardians have been with this place today',
    'hall.label': 'Hall',
    'hall.open': 'Moved to {name}.',
    'col.label': 'Bay',
    'col.find': 'Find a place',
    'col.placeholder': 'Name or place (e.g. A-013)',
    'col.go': 'Find',
    'col.arrive': 'Bay {bay} of the corridor.',
    'col.none': 'No place matches that yet.',
    'col.seat': '{seat}',
    'seat.empty': '{seat} · still empty — “Place my baby” brings them here',
    'seat.hint': 'Walk up to {seat} — a quiet place is waiting here.',
    'hall.full': 'Every place here is taken',
    'hall.left': '{n} places left',
    'reg.hall': 'Which hall shall they rest in',
    'reg.hallHint': '{name} · a quiet place is waiting.',
    'gate.sub': 'Registering a memorial needs a sign-in, so it follows you to another device.',
    'gate.note': 'Looking around, leaving flowers and lighting candles stay open to everyone. Sign in to register a companion.',
    'nav.meadow': 'Meadow',
    'nav.sanctuary': 'Memorial hall',
    'time.morning': 'Morning',
    'time.sunset': 'Sunset',
    'time.night': 'Starlight',
    'hint.look': 'Drag to look',
    'hint.walk': 'WASD to walk',
    'hint.click': 'Click a companion to pet them',
    'dock.place': 'Place my baby',
    'dock.pass': 'Steady Pass · 3D portrait',
    'dock.list': 'On the hill',
    'panel.today': 'On the hill today',
    'panel.loved': 'loved',
    'panel.close': 'Close',
    'rail.demo': 'Sample companions',
    'rail.hideDemo': 'Hide samples',
    'rail.showDemo': 'Show samples',
    'rail.counts': '{real} placed · {demo} samples',
    'rail.empty': 'No companion is shown yet. Place one, or turn the samples back on.',
    'demo.badge': 'sample',
    'demo.note': 'This companion is a fictional example, kept so the hill is not empty on a first visit.',
    'modal.crossed': 'Crossed the bridge',
    'modal.letter': "The guardian's letter",
    'modal.guestbook': 'Guestbook',
    'modal.flower': 'Leave a flower',
    'modal.treat': 'Leave a treat',
    'modal.msgPlaceholder': 'Leave a warm word…',
    'modal.send': 'Send',
    'modal.keepsake': 'Download keepsake card',
    'modal.keepsakeLocked': 'Keepsake card · Pass',
    'modal.empty': 'Be the first to leave a warm word.',
    'modal.flowers': 'flowers',
    'modal.treats': 'treats',
    'modal.words': 'words',
    'modal.visitSanctuary': 'Visit the memorial hall',
    'ticket.title': 'Memory photo ticket',
    'ticket.sub': 'Saved as a 1080×1920 PNG, ready for your Instagram story.',
    'ticket.button': 'Save story photo ticket (9:16)',
    'ticket.buttonSub': '1080×1920 · made for your story',
    'ticket.making': 'Drawing your photo ticket…',
    'ticket.save': 'Save PNG',
    'ticket.close': 'Close',
    'ticket.privacy': 'The photo and the words are drawn on this device only.',
    'ticket.toast': 'Your photo ticket is downloading…',
    'ticket.error': 'The photo ticket could not be saved. Please try once more.',
    'ticket.kicker': 'PAWLIT · MEMORY PHOTO TICKET',
    'ticket.habit': 'A HABIT WE MISS',
    'ticket.nick': 'ONE THING WE REMEMBER',
    'ticket.letter': 'FROM THE GUARDIAN',
    'ticket.quoteDefault': 'Still running free on this hill, always.',
    'ticket.together': '{days} days together',
    'ticket.togetherYM': '{y} yr {m} mo together',
    'ticket.togetherY': '{y} years together',
    'ticket.crossed': 'Crossed the bridge',
    'ticket.forever': 'Still walking this hill together',
    'ticket.markLead': 'pawlit',
    'ticket.markRest': '· a small garden for our baby',
    'ticket.app': 'pawlit.kr',
    'ticket.keep': 'For the days we keep',
    'ticket.stamp': 'IN MEMORY',
    'ticket.serial': 'NO.',
    'ticket.aria': 'Preview of the 9:16 memory photo ticket',
    'invite.button': 'Invite someone',
    'invite.title': 'A quiet invitation',
    'invite.sub': 'No sign-in needed. Whoever opens the link can light one candle a day and leave a word.',
    'invite.linkLabel': 'Invite link',
    'invite.msgLabel': 'The message',
    'invite.copyLink': 'Copy link',
    'invite.copyMsg': 'Copy message',
    'invite.share': 'Share',
    'invite.copied': 'Copied — paste it into Threads or a chat.',
    'invite.missing': 'We could not find the companion in this link. They may live on another device.',
    'invite.previewLabel': 'It will read like this',
    'invite.message': 'Please remember our baby with us.\n\nLight a candle at the link below and a meal is donated to shelter dogs 🕯️\n{url}',
    'relay.title': 'Remember together',
    'relay.petLine': '{n} paws for this companion',
    'relay.petLineOne': '{n} paw for this companion',
    'relay.shared': '{n} paws gathered together / {goal}',
    'relay.donate': 'Every 1,000 pawprints is a mark of the walk we take together.',
    'relay.sub': 'A single candle adds one more pawprint to the walk.',
    'relay.open': 'Light a candle',
    'relay.ownerAction': "Leave today's hello",
    'relay.light': 'Light the candle and leave a paw',
    'relay.noteLabel': 'A short word (optional)',
    'relay.notePh': 'Something you want to say to them…',
    'relay.close': 'Close',
    'relay.guestKicker': 'Visiting as a friend',
    'relay.ownerKicker': 'Visiting as the guardian',
    'relay.guestLine': 'No sign-in needed. One light a day is yours to leave.',
    'relay.ownerLine': "Today's hello adds one more paw for this companion.",
    'relay.already': 'You already left a light today. Come back tomorrow.',
    'relay.gain': 'One more paw · {n} paws for this companion',
    'relay.gainOne': 'One more paw · {n} paw for this companion',
    'relay.whoOwner': 'Guardian',
    'relay.whoGuest': 'a friend',
    'relay.lit': "Today's candle is already lit",
    'thanks.kicker': 'A quiet letter',
    'thanks.title': 'Thank you for remembering so long',
    'thanks.body': 'Thirty paws have gathered for this companion. Here is a small gift — a month with no photo limit, so you can keep more of them close.',
    'thanks.gift': 'Steady Pass · one month · one time only',
    'thanks.until': 'until {date}',
    'thanks.accept': 'I will hold it close',
    'thanks.note': 'A quiet gift, not announced anywhere else.',
    'thanks.toast': 'One month of the Steady Pass has arrived',
    'reg.title': 'Place your baby on the hill',
    'reg.sub': 'They will run here, with the others.',
    'reg.photo': 'A photo',
    'reg.photoHint': 'Tap to choose a photo · stays on this device',
    'reg.photoChange': 'Change photo',
    'reg.name': 'Their name',
    'reg.namePh': 'e.g. Bori',
    'reg.breed': 'Their shape',
    'reg.date': 'The day they crossed',
    'reg.letter': 'A letter to them',
    'reg.letterPh': 'Tell them what you never got to say…',
    'reg.color': 'Fur colour',
    'reg.guardian': 'What they called you',
    'reply.kicker': 'a letter that arrived with the wind',
    'reply.close': 'I will stay a while',
    'reply.memorial': 'Visit the memorial',
    'reply.body': "My dearest {title},\n\nI always knew how hard you tried for me. So please don't blame yourself, and please don't be too sad. My life with you was so full of joy and happiness. Thank you, truly. You filled my whole life with love — I hope you won't stay sad. I hope you smile often, looking forward to the day we meet again.",
    'reply.sign': '— {name}, running on the hill',
    'san.reply': 'A letter from them',
    'reg.style': 'Silhouette',
    'reg.preview': 'Preview',
    'reg.submit': 'Bring them to the hill',
    'reg.cancel': 'Not now',
    'reg.needName': 'Please write their name.',
    'reg.spin': 'Drag to turn',
    'pass.title': 'The Steady Pass',
    'pass.sub': 'Basic remembrance is free, always. The Steady Pass keeps Pawlit\u2019s servers and security running.',
    'pass.free': 'Basic remembrance',
    'pass.freePrice': 'Free, always',
    'pass.f1': 'A place on the meadow',
    'pass.f2': 'One letter & guestbook',
    'pass.f3': 'Flowers, treats, candles',
    'pass.f4': 'No limit on niches or places',
    'pass.f5': '3 memory photos · a link to visit and light a candle',
    'pass.steady': 'Steady Pass',
    'pass.monthly': 'Monthly',
    'pass.annual': 'Yearly',
    'pass.monthlyPrice': '$5.99 / month',
    'pass.annualPrice': '$49 / year',
    'pass.annualNote': 'a lower yearly price',
    'pass.s1': 'Everything in Basic',
    'pass.s2': 'Unlimited photo album',
    'pass.s3': 'High-resolution keepsake poster (PNG)',
    'pass.s4': 'Family co-management (decorate together, add photos)',
    'pass.s5': 'A candle that never goes out, new features first',
    'pass.custom': 'Real 3D portrait, made once',
    'pass.customPrice': '$49 · one-time',
    'pass.customNote': '2 of 6 places left this quarter',
    'pass.customTag': 'One-time, not a subscription',
    'pass.steadyTag': 'subscription · cancel anytime',
    'pass.c1': 'A real 3D portrait made from your photos',
    'pass.c2': 'Placed beside them on the hill and in the memorial hall',
    'pass.c3': 'Full refund before the work begins',
    'pass.start': 'Start the Steady Pass',
    'pass.choosePlan': 'Start',
    'pass.owned': 'Your pass',
    'pass.current': 'Current',
    'pass.active': 'Steady Pass · {plan} · next payment {date}',
    'pass.renews': 'next payment {date}',
    'pass.cancel': 'Cancel',
    'pass.canceled': 'Ends on {date}. You can use everything until then.',
    'pass.cancelNote': 'You can cancel any time before the next payment, and keep using the pass until that day.',
    'pass.inquiry': 'Ask about a portrait',
    'pass.principles': 'How Pawlit is run',
    'pass.pr1': 'Basic remembrance is 100% free — no limit on places, ever.',
    'pass.pr2': 'What the pass brings in first keeps Pawlit\u2019s servers and security running.',
    'pass.pr3': 'Your support keeps the hill open and looked after.',
    'pass.refund': 'Refunds & cancellation',
    'pass.r1': 'Within 7 days of payment, with the paid features unused, we refund in full.',
    'pass.r2': 'The Steady Pass can be cancelled any time before the next payment, and stays open until that day.',
    'pass.r3': 'A real 3D portrait is fully refunded before work begins; after that, a partial refund follows the stage reached.',
    'pass.r4': 'Refunds go back to the way you paid, within 3–5 business days.',
    'terms.link': 'Refund & Terms',
    'terms.kicker': 'PAWLIT · REFUND & TERMS',
    'terms.title': 'Refund & Terms',
    'terms.sub': 'The short version, in plain words. Payments are processed by Polar Software, Inc. as merchant of record.',
    'terms.subTitle': 'Pawlit Plus · $5.99 / month or $49 / year',
    'terms.sub1': 'Full refund within 7 days of your first payment. Write to saemi8007@gmail.com from the email you paid with and we will refund the same card.',
    'terms.sub2': 'After 7 days you can cancel at any time. The subscription stops renewing, and you keep the pass until the end of the period you already paid for.',
    'terms.customTitle': 'Real 3D portrait · $49 one-time',
    'terms.custom1': '100% refund before we begin the work — just write to saemi8007@gmail.com.',
    'terms.custom2': 'Once the work has started, the order is no longer refundable.',
    'terms.keep': 'Everything basic stays free, always: placing a companion, the meadow, the candles and the letters.',
    'terms.contact': 'Questions about a payment? Write to saemi8007@gmail.com — a person reads every mail.',
    'terms.close': 'Close',
    'pass.demo': 'Preview version — no payment is taken.',
    'pass.polarNote': 'Checkout is handled by Polar, our reseller. The receipt comes by email, and a card statement shows Polar Software, Inc.',
    'pass.order': 'Order the 3D portrait',
    'pass.redirect': 'Opening the secure checkout in a new tab…',
    'pass.thanks': 'Thank you — your payment went through. Your receipt is on its way by email. If your pass has not opened within a day, write to saemi8007@gmail.com and we will set it up.',
    'lic.title': 'Already subscribed?',
    'lic.sub': 'Enter the license key from your Pawlit Plus receipt email — it starts with PAWLIT.',
    'lic.label': 'License key',
    'lic.placeholder': 'PAWLIT-XXXX-XXXX-XXXX',
    'lic.activate': 'Activate',
    'lic.checking': 'Checking your key…',
    'lic.empty': 'Paste the license key from your receipt first.',
    'lic.invalid': 'That key was not found, or it is no longer active. Check the receipt email, or write to saemi8007@gmail.com.',
    'lic.expired': 'That key expired on {date}.',
    'lic.other': 'That key belongs to another product, not Pawlit Plus.',
    'lic.limited': 'This key is already active on the maximum number of devices. Turn it off on an old device first, or write to saemi8007@gmail.com.',
    'lic.server': 'The license server did not answer properly. Please try again in a moment.',
    'lic.offline': 'Could not reach the license server. Check your connection and try again.',
    'lic.ok': 'Pawlit Plus is active on this device. Thank you.',
    'lic.active': 'Pawlit Plus · active on this device',
    'pass.support': 'Contact',
    'cloud.offline': 'The shared hill could not be reached — this device is holding your changes.',
    'pass.copy': 'Copy invite link',
    'pass.copied': 'Invite link copied',
    'pass.close': 'Close',
    'pass.customToast': 'Portrait requests are not open in this prototype yet.',
    'pass.customKept': 'This is a one-time commission — your pass stays as it is.',
    'san.title': 'The memorial hall',
    'san.sub': 'A quiet corridor at the end of the hill, where the light stays.',
    'san.enter': 'Enter the memorial hall',
    'san.back': 'Back to the meadow',
    'san.hint': 'Click a niche to sit with them',
    'san.nicheHint': 'Click a niche',
    'san.photo': 'Photo',
    'san.changePhoto': 'Change photo',
    'san.offer': 'Leave something',
    'san.offerings': 'Offerings',
    'san.shelf': 'Shelf',
    'san.letter': 'Letter',
    'san.close': 'Step back',
    'san.focus': 'Sitting with',
    'san.flowers': 'Flowers',
    'san.treat': 'Treat & toy',
    'san.candle': 'Candle',
    'san.familyPhoto': 'Family',
    'san.miniPhoto': 'Memory',
    'san.tune': 'Dress this niche',
    'san.tuneSub': 'Choose a frame and urn finish, then place the keepsakes you love.',
    'san.frameStyle': 'Photo frame',
    'san.urnStyle': 'Urn',
    'san.decor': 'Keepsakes',
    'san.decorDefault': 'Basic look',
    'san.decorClear': 'Clear all',
    'toast.frame': 'Photo frames — {name}.',
    'toast.urn': 'Urn finish — {name}.',
    'toast.decorOn': '{name} is on the shelf.',
    'toast.decorOff': '{name} is taken down.',
    'toast.decorDefault': 'A basic arrangement is set.',
    'toast.decorClear': 'The shelf is clear again.',
    'san.leave': 'Leave',
    'san.bench': 'Stay a while',
    'toast.flower': 'A flower blooms for {name}.',
    'toast.treat': 'A treat is waiting for {name}.',
    'toast.msg': 'Your words are kept.',
    'toast.registered': '{name} is on the hill now.',
    'toast.candle': 'A candle is lit for {name}.',
    'toast.pass': 'The Steady Pass is open — downloads and unlimited photos too.',
    'toast.needPass': 'Keepsake cards are part of the Steady Pass.',
    'toast.photos': 'Photo saved to this device.',
    'toast.poster': 'Your keepsake card is downloading…',
    'toast.enter': 'Walking into the memorial hall…',
    'toast.nicheHint': 'Click a niche to sit with a companion.',
    'hint.enterPrompt': 'Press E or tap to enter',
    'hint.nearDoor': 'The memorial hall door is glowing',
    'common.nickname': 'nickname',
    'common.flower': 'Flower',
    'common.treat': 'Treat',
    'common.msg': 'Word',
    'intro.kicker': 'a quiet place for the ones who travelled ahead',
    'intro.title': 'Pawlit',
    'intro.body': 'Beyond the bridge, Pawlit has kept a small light burning with the pawprints of the companions we love. Walk in, sit beside them, and leave a flower.',
    'intro.enter': 'Walk in',
    'intro.loading': 'Waking Pawlit…',
    'intro.dragHint': 'Best with sound off. Take your time.',
    'you.tag': 'your baby',
    'you.saved': 'Saved on this device',
    'guest.you': 'You',
    'deco.title': 'Today on the hill',
    'zone.dog': 'Sunny Hill',
    'zone.cat': 'Sunlit Garden',
    'zone.small': 'Clover Wood',
    'zone.hub': 'Pawlit Green',
    'zone.label': 'Where to wander',
    'zone.here': 'You are here',
    'zone.jump': 'Walk here',
    'zone.arrive': 'You are at {zone}.',
    'species.dog': 'Dog',
    'species.cat': 'Cat',
    'species.rabbit': 'Rabbit',
    'species.hamster': 'Hamster',
    'species.bird': 'Little bird',
    'reg.species': 'Kind of companion',
    'reg.breed': 'Their shape',
    'reg.memorial': 'How they are remembered',
    'reg.visibility': 'Who can see this place',
    'reg.privacy1': 'Your baby’s photo is shown in the public memorial hall.',
    'reg.privacy2': 'Please check once for anything that identifies a person in the photo — a name tag, an address, a licence plate.',
    'reg.privacy3': 'A photo with a guardian or family in it is private by default. If you make it public, anyone can see it.',
    'reg.photoVis': 'Who can see this photo',
    'reg.photoVisHint.public': 'This photo appears in the public memorial hall.',
    'reg.photoVisHint.private': 'Only you can see this photo. It never appears on the hill.',
    'share.report': 'Report',
    'share.report.aria': 'Report this story',
    'share.report.title': 'Why are you reporting this?',
    'share.report.privacy': 'Personal information',
    'share.report.abuse': 'Abuse',
    'share.report.photo': 'Someone else’s photo',
    'share.report.other': 'Something else',
    'share.report.cancel': 'Never mind',
    'share.report.sent': 'Thank you — we look at it within 24 hours.',
    'share.report.hidden': 'We have hidden this one for you while we look.',
    'share.report.fail': 'It could not be sent. Please write to saemi8007@gmail.com.',
    'pvis.public': 'Public',
    'pvis.private': 'Private',
    'pvis.portrait': 'Their photo',
    'pvis.family': 'Family photo',
    'pvis.memory': 'Memory photo',
    'pvis.changed': '{k} is now {v}.',
    'pvis.ownerOnly': 'Only you can see this photo.',
    'photo.masked': 'We hid the contact details',
    'photo.hidNumbers': 'We hid the personal numbers',
    'photo.tooBig': 'That photo is over 12 MB. Please choose a smaller one.',
    'photo.badType': 'Please choose a JPEG, PNG or WebP photo.',
    'photo.readFail': 'That photo could not be read. Please try another one.',
    'legal.privacy': 'Privacy Policy',
    'legal.terms': 'Terms of Service',
    'legal.credits': 'Credits',
    'acct.dangerTitle': 'My data and account',
    'acct.dangerSub': 'Deleting removes every memorial, photo, note, comment and letter kept on this device and in your account. It cannot be undone.',
    'acct.delete': 'Delete my account',
    'acct.deleteSure': 'Delete everything? This cannot be undone.',
    'acct.deleteGo': 'Delete everything now',
    'acct.cancel': 'Keep my things',
    'acct.deleting': 'Deleting…',
    'acct.deleted': 'Everything saved about you has been deleted.',
    'acct.deletedLocal': 'Everything saved on this device has been deleted.',
    'acct.failed': 'Some items could not be deleted. Please write to saemi8007@gmail.com and we will finish it by hand.',
    'acct.deleteNote': 'When a deletion request arrives, the login account itself is removed at once. To have the email on that login removed too, write once to saemi8007@gmail.com.',
    'vis.label': 'Sharing',
    'vis.public': 'Everyone',
    'vis.invite': 'Invited guests',
    'vis.private': 'Only me',
    'vis.hint.public': 'Anyone who walks the hill may visit this place.',
    'vis.hint.invite': 'Only someone holding the invitation link may open it.',
    'vis.hint.private': 'Only this device, or your signed-in account, may open it.',
    'vis.changed': 'Sharing is now {v}.',
    'memorial.niche': 'Memorial hall niche',
    'memorial.tree': 'Memory tree',
    'memorial.both': 'Both',
    'memorial.note': 'A memory tree grows where they play, with their name and a ribbon.',
    'san.outfit': 'A coat for the hill',
    'outfit.none': 'As they are',
    'outfit.raincoat': 'Yellow raincoat',
    'outfit.sweater': 'Knit sweater',
    'outfit.scarf': 'Red scarf',
    'outfit.crown': 'Flower crown',
    'toast.outfit': '{name} is wearing the {item}.',
    'toast.outfitOff': '{name} is as they always were.',
    'san.urnNote': 'Their name is lettered in gold on the urn.',
    'tree.water': 'Water the tree',
    'tree.watered': 'You watered {name}\u2019s tree — blossoms open.',
    'tree.already': 'The tree has had its water today. Come back tomorrow.',
    'tree.sign': 'Memory tree',
    'tree.hint': 'Click the tree to water it',
    'paws.chip': 'pawprints',
    'paws.goal': '1,000 pawprints',
    'paws.title': 'Footprints we walk together',
    'paws.sub': 'One small step at a time, left here beside them.',
    'paws.how': 'How a pawprint is gathered',
    'paws.act.guest': "A friend's candle",
    'paws.howNote': "A flower, a watering, a stroke, a line of hello, a story in the warm garden, a friend's candle — every step is +1, once a day for each companion.",
    'paws.today': 'Today',
    'paws.total': 'Pawprints together',
    'paws.gain': '+1 \ud83d\udc3e pawprints',
    'paws.capped': 'You have left every pawprint for today. See you tomorrow.',
    'paws.bowl': 'The pawprints we keep',
    'paws.donate': 'Every pawprint is a step taken beside them.',
    'paws.tab': 'Pawprints',
    'paws.donateState': '{have} of {goal} pawprints · {left} to go',
    'paws.donateDone': '1,000 pawprints have gathered here.',
    'paws.donateHint': 'No sign-in and no fee: the pawprints are left here, quietly.',
    'paws.names': 'The friends who walked here',
    'paws.flowers': 'Wildflowers blooming on the hill',
    'paws.close': 'Close',
    'paws.remaining': '{n} more to the goal',
    'paws.done': 'The first goal is met. Thank you.',
    'paws.act.note': 'A line of hello',
    'paws.act.flower': 'A flower left',
    'paws.act.water': 'Water for a memory tree',
    'paws.act.pet': 'A hand on their back',
    'paws.act.visit': 'A quiet visit',
    'paws.act.share': 'A story in the warm garden',
    'paws.ruleOne': '+1 · once a day',
    'paws.food.title': 'Deliveries',
    'paws.food.sub': 'Only what was actually sent is written here — the shelter, the amount and the date.',
    'paws.food.empty': 'Nothing has been sent yet. The pawprints are still gathering.',
    'paws.food.progress': '{done} of {next} pawprints · {left} to go',
    'paws.food.round': '{shelter}',
    'paws.food.bags': '{n} kg',
    'paws.food.bagsMany': '{n} kg of food',
    'paws.food.at': 'sent {date}',
    'paws.food.atSoon': '',
    'paws.food.total': 'sent so far · {n} times',
    'paws.food.next': '{n} more to the next bag',
    'share.title': 'Warm Garden',
    'share.sub': 'A place to share our hearts and memories. Every story about our companion family is welcome here, and I hope this stays a space where we look after each other.',
    'share.tab.day': 'Today',
    'share.tab.week': 'This week',
    'share.tab.month': 'This month',
    'share.top.title': 'The warmest stories right now',
    'share.top.empty': 'No stories have been shared in this span yet.',
    'share.top.badge': 'No. {n}',
    'share.feed.title': 'Stories shared here',
    'share.count': '{n} stories · {r} hearts',
    'share.compose': 'Share a story',
    'share.compose.close': 'Close the writing box',
    'share.name': 'The name you go by',
    'share.name.ph': 'e.g. Bori\u2019s sister',
    'share.nameHint': 'Write it the way you are called \u2014 Bori\u2019s sister, Nabi\u2019s mum, Coco\u2019s dad.',
    'share.body.ph': 'Share today\u2019s feeling, or a memory of your companion\u2026',
    'share.photo': 'Add a photo',
    'share.photo.change': 'Change photo',
    'share.photo.remove': 'Remove',
    'share.avatar': 'Companion photo',
    'share.avatar.mine': 'My companions',
    'share.avatar.upload': 'Another photo',
    'share.post': 'Share it',
    'share.posted': 'Your story is here. +1 pawprint',
    'share.postedAgain': 'Your story is here.',
    'share.guestName': 'A gentle guardian',
    'share.reactions': 'Reactions',
    'share.needMore': 'Please write a name and a story.',
    'share.react.empathy': 'I feel this',
    'share.react.comfort': 'Comfort',
    'share.react.cute': 'So cute',
    'share.react.lovely': 'So lovely',
    'share.react.miss': 'Remembering',
    'share.react.remember': 'I will remember',
    'share.reactToast': 'Your heart reached them.',
    'share.comments': 'Comments',
    'share.comment.ph': 'A warm word\u2026',
    'share.comment.post': 'Post',
    'share.comment.posted': 'Your comment is here. +1 pawprint',
    'share.comment.empty': 'Be the first to leave a comment.',
    'share.mine': 'My story',
    'share.justNow': 'just now',
    'share.minAgo': '{n} min ago',
    'share.hourAgo': '{n} h ago',
    'share.dayAgo': '{n} d ago',
    'share.monthAgo': '{n} mo ago',
    'share.building': 'Warm Garden',
    'share.prompt': 'Step inside and share a story',
    'share.openTray': 'Warm Garden',
    'share.topGo': 'Read this story',
    'share.quiet': 'Please share gently, with care for one another.',
    'rest.open': 'A place to rest',
    'rest.title': 'A quiet corner',
    'rest.sub': 'Sit down for a moment. Leave a line, light a candle for someone, and let the hill breathe with you.',
    'rest.nick': 'The name you go by',
    'rest.placeholder': 'One line about today\u2026',
    'rest.post': 'Leave it here',
    'rest.candle': 'candles',
    'rest.reply': 'A word of comfort',
    'rest.replyPh': 'A short, warm reply\u2026',
    'rest.candleToast': 'A candle is lit.',
    'rest.thanks': 'Your words are resting here.',
    'rest.empty': 'Be the first to leave a word.',
    'rest.bench': 'Rest on the bench',
    'wall.title': 'Family wall',
    'wall.sub': 'A quiet place for the family to keep in touch.',
    'wall.tab': 'Family wall',
    'wall.placeholder': 'A word for the family\u2026',
    'wall.send': 'Post',
    'wall.replyTo': 'Reply to {who}',
    'wall.replyPh': 'A short reply\u2026',
    'wall.empty': 'Leave the first word here.',
    'wall.nick': 'Your name',
    'wall.posted': 'Posted on the family wall.',
    'album.title': 'Memory album',
    'album.open': 'Memory album',
    'album.sub': 'Photos with a date and a line of memory.',
    'album.free': 'Basic keeps three photos',
    'album.pass': 'The Steady Pass keeps them without limit',
    'album.add': 'Add a photo',
    'album.memo': 'A line of memory',
    'album.memoPh': 'What happened that day\u2026',
    'album.date': 'The day',
    'album.empty': 'No photos yet.',
    'album.locked': 'The free album keeps three photos. The Steady Pass opens it without limit.',
    'album.count': '{n} photos',
    'album.delete': 'Remove',
    'album.added': 'The photo is in the album.',
    'album.full': 'The free album is full \u2014 three photos.',
    'album.needPhoto': 'Choose a photo first.',
    'audio.title': 'Music box',
    'audio.on': 'Play the music box',
    'audio.off': 'Mute',
    'audio.started': 'A quiet music box begins.',
    'audio.muted': 'The hill is quiet again.',
    'bench.rest': 'Sit on the bench',
    'hint.click.any': 'Click a companion to visit',
    'toast.treePlanted': 'A memory tree now grows for {name}.',
    'toast.newZone': '{zone} \u00b7 {n} friends here',
    'walk.together': 'Walk together',
    'walk.stay': 'Stay close',
    'walk.on': 'Your guardian walks beside {name}.',
    'walk.off': 'Your guardian stays here, watching over {name}.',
    'guardian.name': 'Guardian',
    'pet.stroke': 'Gently pet',
    'pet.pat': 'Pat, pat',
    'pet.again': 'Once more',
    'pet.memorial': 'Visit the memorial',
    'pet.close': 'Close the card',
    'pet.cardHint': 'You sat down beside {name}.',
    'pet.gain': '+1 \ud83d\udc3e for sitting with them',
    'pet.toast': 'You are beside {name}.',
    'pet.line.stroke1': '{name} pressed a forehead into your hand and closed both eyes.',
    'pet.line.stroke2': 'Breath moved slowly under your palm — {name}\u2019s, calm and warm.',
    'pet.line.stroke3': '{name} wagged a tail so slowly it was almost a sigh.',
    'pet.line.stroke4': '{name} rested a chin in your palm and simply stayed.',
    'pet.line.stroke5': '\u201cYou came.\u201d It felt like that, from {name}.',
    'pet.line.stroke6': 'The softest ear folded under your fingertips, and they leaned in.',
    'pet.line.pat1': 'At the first pat, {name} opened one eye, then both.',
    'pet.line.pat2': 'Pat, pat. {name}\u2019s head tipped toward your hand.',
    'pet.line.pat3': '{name} stretched small and settled down again, closer.',
    'pet.line.pat4': 'Up and down, slowly — {name}\u2019s back rose and fell with yours.',
    'pet.line.pat5': 'A little thump of a tail answered the last pat.',
    'adopt.tab': 'Waiting for a family',
    'adopt.intro': 'The warmth gathered on the hill can reach a real home. These are the shelter notices kept quietly in this corner.',
    'adopt.seed': 'Illustrative card',
    'adopt.age': 'about {n} years old',
    'adopt.shelter': 'Shelter',
    'adopt.region': 'Region',
    'adopt.contact': 'How to reach them',
    'adopt.contactBody': 'Shelter visits and adoption counselling are arranged with the shelter directly. Contact details are shared once a shelter is connected here.',
    'adopt.how': 'How a shelter and a family meet',
    'adopt.step1': 'Find a child on a shelter\u2019s own notice.',
    'adopt.step2': 'Book a quiet visit and meet them once.',
    'adopt.step3': 'Go through the adoption review and a home check.',
    'adopt.step4': 'Become family — and keep a place for them on the hill, too.',
    'adopt.note': 'Once a shelter has agreed, its real notices will take these places. Everything shown now is a fictional example, kept to show the shape of the corner.',
    'adopt.promise': 'Adoption takes on the whole of a small life. There is no hurry here.',
    'adopt.details': 'Details',
    'adopt.close': 'Back',

    /* —— v4 — a remembered habit, seasons, the candle, the easel —— */
    'reg.birth': 'Their birthday (optional)',
    'reg.habit': 'One thing you miss (optional)',
    'reg.habitPh': 'e.g. the one who ran over at the sound of a sweet-potato bag',
    'san.habit': 'A remembered habit',
    'san.habitEmpty': 'Write down one small habit of {name}\u2019s, and it will come back each time you stroke them.',
    'san.habitEdit': 'Edit',
    'san.habitSave': 'Save',
    'san.habitCancel': 'Cancel',
    'san.birth': 'born',
    'toast.habit': 'A remembered habit is kept for {name}.',
    'pet.habit1': 'That small habit keeps coming back today — \u201c{habit}\u201d.',
    'pet.habit2': 'Halfway through the stroking: \u201c{habit}\u201d. It is as if {name} is right under your hand.',
    'pet.habit3': '\u201c{habit}\u201d — today, that one small thing is missed the most.',
    'reply.habit': 'And one more thing I have not forgotten — \u201c{habit}\u201d. That small thing made every one of my days softer.',

    /* —— the companion's traits: how their own words sound —— */
    'tools.open': 'Little comforts',
    'tools.title': 'Small things to keep by your side',
    'trait.label': 'Their traits',
    'trait.hint': 'Pick a few, and the words they send you and the seasonal notes will sound like them. Up to three.',
    'trait.snack': 'Treat lover',
    'trait.walk': 'Walk lover',
    'trait.nap': 'Nap lover',
    'trait.velcro': 'Velcro baby',
    'trait.shy': 'Gentle & shy',
    'trait.ball': 'Ball chaser',
    'trait.sun': 'Sun seeker',
    'san.traits': 'Traits',
    'san.traitHint': 'Their words and seasonal notes follow these.',
    'toast.traits': '{name}\u2019s traits are kept.',
    'trait.max': 'Up to three traits.',
    'pet.trait.snack1': '{name} lifts their head at the sound of a treat bag. That same look: \u201cJust one piece?\u201d',
    'pet.trait.snack2': '{name} nudges your palm with their nose. \u201cIs there something tasty today?\u201d',
    'pet.trait.walk1': '{name} looks at the door, then back at you. \u201cWhere shall we walk today?\u201d',
    'pet.trait.walk2': 'A breeze carries the smell of a walk, and {name}\u2019s tail answers first.',
    'pet.trait.nap1': '{name} curls up on your lap and is asleep in a moment.',
    'pet.trait.nap2': '{name} gives a big yawn, rests their chin by your side, and closes their eyes.',
    'pet.trait.velcro1': 'Wherever you move, {name} is three steps behind.',
    'pet.trait.velcro2': '{name} rests a front paw on your foot, not letting go.',
    'pet.trait.shy1': '{name} steps back a little, licks your fingertip, then comes close again.',
    'pet.trait.shy2': 'Their ears lift at a strange sound, then soften again at your voice.',
    'pet.trait.ball1': '{name} brings the ball and sets it down in front of you. \u201cOne more!\u201d',
    'pet.trait.ball2': '{name} races across the hill after the ball and comes back out of breath.',
    'pet.trait.sun1': '{name} finds the patch of sunlight and stretches out long.',
    'pet.trait.sun2': '{name} is lying with eyes closed in the sun. It looks like the warmest spot.',
    'reply.trait.snack': 'And one more thing — I was always the first one running at the rustle of a treat bag. Have something good today, a little extra for me.',
    'reply.trait.walk': 'And one more thing — I already had the leash in my mouth before you said \u201cwalk\u201d. Take the good long way today.',
    'reply.trait.nap': 'And one more thing — your lap was the best bed in the world. Sleep well tonight, too.',
    'reply.trait.velcro': 'And one more thing — wherever you went, I was three steps behind. I still am, right beside you.',
    'reply.trait.shy': 'And one more thing — I was a little timid, but your hand always made me brave. I remember that hand.',
    'reply.trait.ball': 'And one more thing — one ball was enough to make a whole day good. Next time, one more game with the best ball.',
    'reply.trait.sun': 'And one more thing — I always found the sunny spot first. I hope good light comes through your window today.',
    'wish.trait.snack.snow': 'On snowy days I loved the smell of a warm sweet potato most. Did you have something tasty today?',
    'wish.trait.snack.blossom': 'I think I can smell a treat somewhere among the flowers. Did you eat something good today?',
    'wish.trait.snack.calm': 'The breeze today reminded me of the treat in your hand. Are you eating well?',
    'wish.trait.walk.snow': 'Let me walk the snowy path first. Take it slowly today, so you don\u2019t slip.',
    'wish.trait.walk.blossom': 'I am walking a path full of flowers. It feels like walking beside you again.',
    'wish.trait.walk.calm': 'Today\u2019s breeze is perfect for a walk. I will take one step toward you.',
    'wish.trait.nap.snow': 'The sound of snow is so cosy that I want to sleep a little longer. Sleep well too.',
    'wish.trait.nap.blossom': 'I am napping on a bed of fallen petals. Having a good dream.',
    'wish.trait.nap.calm': 'An afternoon with nothing to do is the best. I miss sleeping on your lap.',
    'wish.trait.velcro.snow': 'Even in the snow, your side is the warmest place. I will stay a little closer today.',
    'wish.trait.velcro.blossom': 'Petals may fly, but I follow you. Three steps behind, wherever you go.',
    'wish.trait.velcro.calm': 'I am sitting beside you again today. Even if you can\u2019t see me, I am right here.',
    'wish.trait.shy.snow': 'I hid a little when the snow came. But if you call, I will find my courage.',
    'wish.trait.shy.blossom': 'Every falling petal startles me a little. With your hand here, it is all right.',
    'wish.trait.shy.calm': 'Quiet days are my favourite. I will stay quietly by your side.',
    'wish.trait.ball.snow': 'I rolled a snowball like a ball. If you threw it, I would chase it all the way.',
    'wish.trait.ball.blossom': 'Petals fly like balls and I keep chasing them. What a good day!',
    'wish.trait.ball.calm': 'One ball is enough to make a day joyful. I remember the hand that threw it.',
    'wish.trait.sun.snow': 'The snow is cold, but the sun is warm. I found a spot as good as your windowsill.',
    'wish.trait.sun.blossom': 'The sun is lovely, so I am lying in the middle of the flowers. Will you sit here too?',
    'wish.trait.sun.calm': 'Today\u2019s sunlight felt like your hand, so I closed my eyes for a long while.',
    'season.label': 'Season',
    'season.calm': 'A quiet day',
    'season.calmSub': 'A still wind, the hill as it is',
    'season.snow': 'First snow',
    'season.snowSub': 'Soft snow drifting down',
    'season.blossom': 'Blossom day',
    'season.blossomSub': 'Petals scattering quietly',
    'season.chipTitle': 'Seasons and anniversaries',
    'season.title': 'Seasons and anniversaries',
    'season.sub': 'Change the weather on the hill, and open the note a companion left for today.',
    'season.pick': 'How the hill feels today',
    'season.changed': 'The hill is now {season}.',
    'season.noteTitle': 'Today on the hill',
    'season.openNote': 'Open the note',
    'season.close': 'Close',
    'season.anniv.none': 'Today is an ordinary, gentle day. They are still here all the same.',
    'season.anniv.birth': '{name}\u2019s birthday',
    'season.anniv.cross': 'the day {name} crossed the bridge',
    'season.anniv.plain': 'a companion remembered quietly today',
    'season.anniv.next': 'Next anniversary · {name} · in {days} days',
    'season.anniv.today': 'today is the day',
    'wish.kicker': 'a note that arrived with the {season}',
    'wish.sign': '— {name}, running on the hill',
    'wish.close': 'Keep it close',
    'wish.memorial': 'Visit the memorial',
    'wish.birth': 'Today is my birthday. Thank you for sending me into this world — that one day changed my whole life.',
    'wish.cross': 'Today is the day I crossed the bridge. I still remember the last thing we said. Stay a little longer today, slowly.',
    'wish.note.snow1': 'I hear it is cold today. Wear something warm — the hill keeps me warm, so do not worry about me.',
    'wish.note.snow2': 'The first snow came. I sat by the window for a long while, the way we used to. Your place is still empty and waiting.',
    'wish.note.snow3': 'Do not let your feet get cold. I will run all over the snow for the both of us.',
    'wish.note.blossom1': 'The flowers opened. I am sitting in your favourite spot first, keeping it warm.',
    'wish.note.blossom2': 'The wind was warm today, and I remembered the smell of your fur. It is a good spring.',
    'wish.note.blossom3': 'Every time the petals drift, it feels like you are running toward me. Walk slowly, it is all right.',
    'wish.note.calm1': 'The wind was kind today, and your smiling face kept coming to mind. You are doing all right, yes?',
    'wish.note.calm2': 'The days with nothing in them are the best ones. Like the days we walked together.',
    'wish.note.calm3': 'Are you eating properly? I am eating well and sleeping well here.',
    'candle.open': 'A minute by candlelight',
    'candle.title': 'One quiet minute',
    'candle.line': 'You missed them so much today. Rest now.',
    'candle.line2': 'You rested well. Today, too, you loved enough.',
    'candle.breathIn': 'Breathe in, slowly',
    'candle.breathOut': 'Breathe out, a little longer',
    'candle.done': 'The flame settles, and the heart stays',
    'candle.music': 'Music box with the candle',
    'candle.musicOn': 'Music box on',
    'candle.close': 'Close gently',
    'candle.hint': 'Sixty quiet seconds. You can close it whenever you like.',
    'candle.toast': 'A quiet minute, just for you.',
    'easel.chip': 'Today\u2019s easel',
    'easel.kicker': 'Today\u2019s easel',
    'easel.meta.birth': 'Today is {name}\u2019s birthday',
    'easel.meta.cross': 'Today is the day {name} crossed the bridge',
    'easel.meta.plain': 'Today, this companion is remembered quietly',
    'easel.line': 'One companion\u2019s photograph rests on the wooden easel for a day. Anyone who walks in may add a small light.',
    'easel.count': '{n} people are remembering together',
    'easel.light': 'Remember together',
    'easel.lit': 'A candle is already lit today',
    'easel.thanks': 'Thank you. One more small light is burning for {name}.',
    'easel.next': 'Next anniversary · {name} · in {days} days',
    'easel.memorial': 'See their place',
    'easel.close': 'Step back',
    'easel.toast': 'A candle is lit on the easel for {name}.',
    'easel.oneADay': 'One light a day, quietly.',

    /* —— v8 — the weather outside, the heart mailbox, a night we shine together —— */
    'wx.title': 'The weather on the hill',
    'wx.sub': 'On a day it really rains or snows outside, a quiet rain or snow falls over their garden too. You can preview any weather here.',
    'wx.mode.actual': 'Real weather',
    'wx.mode.actualSub': 'Follow the sky outside today',
    'wx.mode.rain': 'A rainy day',
    'wx.mode.rainSub': 'Preview a gentle rain',
    'wx.mode.snow': 'A snowy day',
    'wx.mode.snowSub': 'Preview soft snow',
    'wx.mode.calm': 'Clear day',
    'wx.mode.calmSub': 'No rain, no snow',
    'wx.rainNote': 'It is raining outside today, so a gentle rain falls over their garden too.',
    'wx.snowNote': 'It is snowing outside today, so soft snow settles over their garden too.',
    'wx.clearNote': 'The sky outside is clear today, and the garden is bright and quiet.',
    'wx.unknownNote': 'The garden is quiet today.',
    'wx.live': 'Live weather · Open-Meteo',
    'wx.sample': 'Preview',
    'wx.locating': 'Finding where you are…',
    'wx.here': 'Using the sky where you are',
    'wx.seoul': 'Using Seoul’s sky',
    'wx.locBtn': 'Use my location',
    'wx.locDenied': 'Location was not shared, so we are looking at Seoul’s sky.',
    'wx.changed': 'A {weather} falls over the garden.',
    'wx.open': 'Change the weather',
    'wx.calmDown': 'Let it be quiet',
    'wx.label': 'Weather',
    'wx.rain': 'rain',
    'wx.snow': 'snow',
    'wx.clear': 'clear sky',
    'mb.chip': 'Heart mailbox',
    'mb.chipTitle': 'A warm line from another guardian',
    'mb.btn': 'Heart mailbox',
    'mb.title': 'Heart mailbox',
    'mb.sub': 'A warm line from another guardian, left without a name. Nothing about the writer is shown — only the words.',
    'mb.received': 'Letters that arrived',
    'mb.empty': 'No letter has arrived yet. The first one always feels like a hand on the shoulder.',
    'mb.sendTitle': 'Send one warm line',
    'mb.sendSub': 'It travels without your name. Only the words go.',
    'mb.target': 'To {name}',
    'mb.placeholder': 'A short warm line for this guardian…',
    'mb.send': 'Send quietly',
    'mb.sent': 'Your warm line is on its way.',
    'mb.anon': 'from an unnamed guardian',
    'mb.mine': 'sent by you',
    'mb.count': '{n} letters',
    'mb.countOne': '{n} letter',
    'mb.presetLabel': 'Or pick a warm line',
    'mb.tooShort': 'A little longer, please — one warm sentence.',
    'mb.blocked': 'That line has a link or a word we cannot pass on. Please write it a little differently.',
    'mb.saveImage': 'Save the letter as an image',
    'mb.saved': 'The letter is downloading…',
    'mb.emptyLetter': 'Write a line first.',
    'mb.privacy': 'Letters are words only — no name, no account, no photo.',
    'mb.foot': 'Letters left without a name, gathered here for {name}.',
    'mb.paperKicker': 'A LETTER LEFT WITHOUT A NAME',
    'mb.paperFoot': 'left in the heart mailbox',
    'mb.openFor': 'Letters for {name}',
    'mb.focusSend': 'Write to {name}',
    'festive.chip': 'Together, a shining night',
    'festive.short': 'Shining night',
    'festive.on': 'Lights on',
    'festive.off': 'Lights off',
    'festive.title': 'A night we shine together',
    'festive.sub': 'Through December and the first days of January the hill opens warm gold lights. Every candle the guardians lit gathers in the sky as one star.',
    'festive.auto': 'Season only (Dec 1 – Jan 6)',
    'festive.onOpt': 'On now',
    'festive.offOpt': 'Off for now',
    'festive.gathered': '{n} lights are gathered in the sky tonight.',
    'festive.gatheredOne': '{n} light is gathered in the sky tonight.',
    'festive.toastOn': 'The hill is lit — a warm night together.',
    'festive.toastOff': 'The night lights are resting.',
    'festive.label': 'A shining night',
    'festive.badge': 'Season',

    /* v10 — an optional account, for carrying a companion to another device */
    'account.open': 'Sign in',
    'account.signedInPlain': 'Signed in',
    'account.signedInAria': 'Signed in as {email}',
    'account.kicker': 'Optional',
    'account.title': 'Keep them on every device',
    'account.sub': 'Everything works without signing in. Sign in only if you want the companions you placed to follow you to another phone or computer.',
    'account.inSub': 'You are signed in on this device. Sign in with the same email on another phone or computer and these companions will be there too.',
    'account.emailLabel': 'Email',
    'account.emailPh': 'you@example.com',
    'account.send': 'Email me a sign-in link',
    'account.sending': 'Sending…',
    'account.privacy': 'Your email is used for signing in only. It is never shown to other visitors.',
    'account.or': 'or',
    'account.kakao': 'Continue with Kakao',
    'account.sent': 'We sent a sign-in link to {email}.',
    'account.sentHint': 'Open your inbox and tap the link — it brings you back to this hill. If you cannot find it, check the spam folder.',
    'account.resend': 'Send it again',
    'account.ownerNote': 'The companions you placed in this browser are linked to this account.',
    'account.logout': 'Sign out',
    'account.close': 'Close',
    'account.invalidEmail': 'Please check the email address.',
    'account.rateLimited': 'Too many links just now. Please try again in a few minutes.',
    'account.sendFailed': 'The link could not be sent. Please try again in a moment.',
    'account.needCloud': 'This browser is keeping everything on the device for now.',
    'account.signedInToast': 'Signed in as {email}. Your companions are here.',
    'account.claimed': '{n} companion(s) placed on this device are now on your account.',
    'account.loggedOut': 'Signed out. The companions on this device stay here.',
    'account.authError': 'That sign-in link has expired or was already used. Please ask for a new one.'
  },
  ko: {
    'brand.name': '포우릿',
    'brand.en': 'Pawlit',
    'brand.tag': '무지개 다리 너머, 작은 불빛',
    'brand.home': '반려가족 추모공간',
    'type.normal': '보통',
    'type.large': '크게',
    'type.xlarge': '아주 크게',
    'type.aria': '글씨 크기: {size}',
    'type.changed': '글씨를 {size}로 바꿨어요.',
    'pat.rest': '조용한 토닥임',
    'pat.button': '조용한 토닥임',
    'pat.who': '한 보호자',
    'pat.toast': '{name} 곁에 조용한 토닥임을 두고 왔어요.',
    'pat.restToast': '토닥임을 전했어요. 마음이 닿기를.',
    'pat.already': '오늘은 이미 이 마음에 토닥임을 전했어요.',
    'pat.line1': '오늘도 같은 마음이어도 괜찮아요. 옆에 앉아 있을게요.',
    'pat.line2': '천천히 걸어도 괜찮아요. 여기서 기다릴게요.',
    'pat.line3': '당신의 사랑이 아이에게 닿았어요. 저도 그 마음을 알아요.',
    'rest.warmth': '오늘 이곳에서 {n}명의 보호자가 마음을 나눴어요 · 촛불 {c}개',
    'relay.warmth': '오늘 {n}명의 보호자가 이 자리에 함께 머물렀어요',
    'hall.label': '추모관',
    'hall.open': '{name}(으)로 이동했어요.',
    'col.label': '열',
    'col.find': '자리 찾기',
    'col.placeholder': '이름 또는 자리 (예: A-013)',
    'col.go': '찾기',
    'col.arrive': '{bay}열, 복도 끝까지 이어져요.',
    'col.none': '아직 맞는 자리가 없어요.',
    'col.seat': '{seat}',
    'seat.empty': '{seat} · 비어 있는 자리예요. ‘내 아이 등록’으로 모실 수 있어요',
    'seat.hint': '{seat} 앞으로 안내했어요. 여기 조용한 자리가 기다리고 있어요.',
    'hall.full': '자리가 가득 찼어요',
    'hall.left': '{n}자리 남았어요',
    'reg.hall': '어느 관에 모실까요',
    'reg.hallHint': '{name} · 조용한 자리가 기다리고 있어요.',
    'gate.sub': '등록한 아이를 다른 기기에서도 이어 보려면 로그인이 필요해요.',
    'gate.note': '둘러보기·꽃·촛불은 로그인 없이도 그대로예요. 추모관을 등록하려면 먼저 로그인해 주세요.',
    'nav.meadow': '언덕',
    'nav.sanctuary': '추모관',
    'time.morning': '아침',
    'time.sunset': '노을',
    'time.night': '별빛',
    'hint.look': '드래그해서 둘러보기',
    'hint.walk': 'WASD로 걷기',
    'hint.click': '아이를 눌러 쓰다듬어 보세요',
    'dock.place': '내 아이 등록',
    'dock.pass': '든든 패스 · 3D 맞춤',
    'dock.list': '언덕의 아이들',
    'panel.today': '오늘 언덕에 있는 아이들',
    'panel.loved': '마음이 닿음',
    'panel.close': '닫기',
    'rail.demo': '시연용 아이들',
    'rail.hideDemo': '시연용 아이 숨기기',
    'rail.showDemo': '시연용 아이 보기',
    'rail.counts': '실제 아이 {real} · 시연 아이 {demo}',
    'rail.empty': '아직 보여드릴 아이가 없어요. 내 아이를 등록하거나 시연용 아이들을 다시 켜 보세요.',
    'demo.badge': '시연용',
    'demo.note': '이 아이는 언덕이 비어 보이지 않도록 둔 가상의 예시예요. 실제로 등록한 아이는 이 표시가 없어요.',
    'modal.crossed': '무지개 다리를 건넌 날',
    'modal.letter': '보호자의 편지',
    'modal.guestbook': '방명록',
    'modal.flower': '꽃 한 송이',
    'modal.treat': '간식 하나',
    'modal.msgPlaceholder': '따뜻한 한마디 남겨주세요…',
    'modal.send': '남기기',
    'modal.keepsake': '기념 카드 내려받기',
    'modal.keepsakeLocked': '기념 카드 · 패스',
    'modal.empty': '첫 번째 따뜻한 말을 남겨보세요.',
    'modal.flowers': '송이의 꽃',
    'modal.treats': '개의 간식',
    'modal.words': '마디의 말',
    'modal.visitSanctuary': '추모관으로',
    'ticket.title': '기억 포토티켓',
    'ticket.sub': '1080×1920 PNG로 저장해 인스타 스토리에 바로 올려보세요.',
    'ticket.button': '인스타 스토리 포토티켓 저장 (9:16)',
    'ticket.buttonSub': '1080×1920 · 스토리에 바로 올려보세요',
    'ticket.making': '포토티켓을 그리는 중…',
    'ticket.save': 'PNG로 저장',
    'ticket.close': '닫기',
    'ticket.privacy': '사진과 글은 이 기기에서만 이미지로 그려져요.',
    'ticket.toast': '포토티켓을 내려받는 중…',
    'ticket.error': '포토티켓을 저장하지 못했어요. 한 번만 다시 눌러주세요.',
    'ticket.kicker': 'PAWLIT · 기억 포토티켓',
    'ticket.habit': '그리운 버릇',
    'ticket.nick': '기억하는 한마디',
    'ticket.letter': '보호자의 편지',
    'ticket.quoteDefault': '언제나 이 언덕에서, 마음껏 뛰어놀고 있어요.',
    'ticket.together': '함께한 {days}일',
    'ticket.togetherYM': '{y}년 {m}개월 함께',
    'ticket.togetherY': '{y}년 함께',
    'ticket.crossed': '무지개별로 떠난 날',
    'ticket.forever': '지금도 이 언덕을 함께 걷는 중',
    'ticket.markLead': 'pawlit',
    'ticket.markRest': '· 우리 아이의 작은 정원',
    'ticket.app': 'pawlit.kr',
    'ticket.keep': '우리가 간직할 날들',
    'ticket.stamp': '기억',
    'ticket.serial': 'NO.',
    'ticket.aria': '9:16 기억 포토티켓 미리보기',
    'invite.button': '지인 초대장 보내기',
    'invite.title': '지인 초대장',
    'invite.sub': '로그인 없이 열려요. 링크를 받은 분은 하루 한 번 촛불을 켜고 마음을 남길 수 있어요.',
    'invite.linkLabel': '초대 링크',
    'invite.msgLabel': '함께 보낼 문구',
    'invite.copyLink': '링크 복사',
    'invite.copyMsg': '문구 복사',
    'invite.share': '공유하기',
    'invite.copied': '복사했어요. 스레드나 카톡에 붙여넣어 주세요.',
    'invite.missing': '이 링크의 아이를 찾지 못했어요. 다른 기기에만 있는 아이일 수 있어요.',
    'invite.previewLabel': '이렇게 보여요',
    'invite.message': '우리 아이를 함께 기억해 주세요.\n\n아래 링크에서 촛불을 켜주시면 유기견 친구들에게 사료가 기부돼요 🕯️\n{url}',
    'relay.title': '함께 기억할게요',
    'relay.petLine': '이 아이의 발자국 {n}',
    'relay.petLineOne': '이 아이의 발자국 {n}',
    'relay.shared': '함께 모은 발자국 {n} / {goal}',
    'relay.donate': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'relay.sub': '촛불 하나가 이 아이의 발자국이 돼요.',
    'relay.open': '함께 기억할게요',
    'relay.ownerAction': '오늘의 안부 남기기',
    'relay.light': '촛불 켜고 발자국 남기기',
    'relay.noteLabel': '짧은 한마디 (선택)',
    'relay.notePh': '이 아이에게 남기고 싶은 한마디…',
    'relay.close': '닫기',
    'relay.guestKicker': '지인으로 방문 중이에요',
    'relay.ownerKicker': '보호자로 방문 중이에요',
    'relay.guestLine': '로그인 없이, 하루 한 번 마음을 남길 수 있어요.',
    'relay.ownerLine': '오늘의 안부를 남기면 이 아이의 발자국이 하나 쌓여요.',
    'relay.already': '오늘은 이미 마음을 남겼어요. 내일 다시 들러주세요.',
    'relay.gain': '발자국 +1 · 이 아이의 발자국 {n}',
    'relay.gainOne': '발자국 +1 · 이 아이의 발자국 {n}',
    'relay.whoOwner': '보호자',
    'relay.whoGuest': '지인',
    'relay.lit': '오늘의 촛불이 켜져 있어요',
    'thanks.kicker': '조용한 편지',
    'thanks.title': '오래 기억해 주셔서 감사해요',
    'thanks.body': '한 아이의 발자국이 서른 개 모였어요. 한 달 동안 사진 제한 없이 마음을 더 담으실 수 있게 작은 선물을 드릴게요.',
    'thanks.gift': '든든 패스 1개월 · 1회 한정',
    'thanks.until': '{date}까지',
    'thanks.accept': '마음 담아 받을게요',
    'thanks.note': '밖에 알리지 않는, 조용한 선물이에요.',
    'thanks.toast': '든든 패스 1개월이 도착했어요',
    'reg.title': '내 아이를 언덕에',
    'reg.sub': '이제 이 언덕에서, 다른 아이들과 함께 뛰어놀아요.',
    'reg.photo': '사진 한 장',
    'reg.photoHint': '눌러서 사진 고르기 · 이 기기에만 저장돼요',
    'reg.photoChange': '사진 바꾸기',
    'reg.name': '아이의 이름',
    'reg.namePh': '예: 보리',
    'reg.breed': '아이의 모습',
    'reg.date': '다리를 건넌 날',
    'reg.letter': '아이에게 쓰는 편지',
    'reg.letterPh': '미처 다 하지 못한 말을 적어주세요…',
    'reg.color': '털 색',
    'reg.guardian': '아이가 부르던 호칭',
    'reply.kicker': '바람에 실려 온 편지',
    'reply.close': '곁에 있을게요',
    'reply.memorial': '추모관 보기',
    'reply.body': '나의 사랑하는 {title}에게,\n\n당신이 나를 위해 최선을 다한 걸 난 너무 잘 알아요. 그러니 자책하지도, 너무 슬퍼하지도 말아요. 당신과 함께했던 나의 삶은 너무 기쁘고 행복했어요. 정말 고마워요. 내 견생을 사랑으로 채워준 당신이 슬프지 않고, 나랑 다시 만날 날을 기대하며 많이 웃었으면 좋겠어요.',
    'reply.sign': '— 언덕에서 뛰노는 {name}',
    'san.reply': '아이가 보낸 편지',
    'reg.style': '체형',
    'reg.preview': '미리보기',
    'reg.submit': '언덕으로 모셔오기',
    'reg.cancel': '나중에',
    'reg.needName': '아이의 이름을 적어주세요.',
    'reg.spin': '드래그해서 돌려보기',
    'pass.title': '든든 패스',
    'pass.sub': '기본 추모는 언제나 무료예요. 든든 패스는 포우릿의 서버와 보안을 지켜요.',
    'pass.free': '기본 추모',
    'pass.freePrice': '평생 무료',
    'pass.f1': '언덕 위의 자리',
    'pass.f2': '편지 1통과 방명록',
    'pass.f3': '꽃·간식·촛불 남기기',
    'pass.f4': '안치처·자리 확장 무제한',
    'pass.f5': '추억 사진 3장 · 구경/촛불 링크 공유',
    'pass.steady': '든든 패스',
    'pass.monthly': '월간',
    'pass.annual': '연간',
    'pass.monthlyPrice': '월 2,900원',
    'pass.annualPrice': '연 25,000원',
    'pass.annualNote': '세 달치를 아끼는 셈',
    'pass.s1': '기본 추모의 모든 것',
    'pass.s2': '사진첩 무제한',
    'pass.s3': '고화질 기념 카드(PNG)',
    'pass.s4': '가족 공동 관리 (함께 꾸미기·사진 올리기)',
    'pass.s5': '꺼지지 않는 촛불, 새 기능 먼저',
    'pass.custom': '실사 3D 맞춤 제작',
    'pass.customPrice': '29,000원 · 1회',
    'pass.customNote': '이번 분기 6자리 중 2자리 남음',
    'pass.customTag': '구독 아님 · 단건 제작',
    'pass.steadyTag': '구독 · 언제든 해지',
    'pass.c1': '사진을 바탕으로 실사 3D로 제작',
    'pass.c2': '언덕과 추모관, 아이 곁에 배치',
    'pass.c3': '제작 착수 전 전액 환불',
    'pass.start': '든든 패스 시작',
    'pass.choosePlan': '시작하기',
    'pass.owned': '이용 중',
    'pass.current': '이용 중',
    'pass.active': '든든 패스 · {plan} · 다음 결제 {date}',
    'pass.renews': '다음 결제 {date}',
    'pass.cancel': '해지하기',
    'pass.canceled': '{date}까지 그대로 이용할 수 있어요.',
    'pass.cancelNote': '구독은 언제든 다음 결제 전에 해지할 수 있고, 그날까지는 그대로 이용할 수 있어요.',
    'pass.inquiry': '제작 문의하기',
    'pass.principles': '포우릿을 운영하는 원칙',
    'pass.pr1': '기본 추모는 100% 무료, 자리 확장도 무제한이에요.',
    'pass.pr2': '유료 수익은 포우릿의 서버와 보안을 유지하는 데 먼저 쓰여요.',
    'pass.pr3': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'pass.refund': '환불·해지 규정',
    'pass.r1': '결제 후 7일 이내, 유료 기능을 쓰지 않았다면 전액 환불해 드려요.',
    'pass.r2': '든든 패스는 언제든 다음 결제 전에 해지할 수 있고, 그날까지는 그대로 이용할 수 있어요.',
    'pass.r3': '실사 3D 맞춤 제작은 제작 착수 전 전액 환불, 착수 후에는 진행 단계에 따라 부분 환불돼요.',
    'pass.r4': '환불은 결제한 수단으로 영업일 기준 3~5일 안에 돌려드려요.',
    'terms.link': '환불·약관',
    'terms.kicker': 'PAWLIT · REFUND & TERMS',
    'terms.title': '환불·이용 약관',
    'terms.sub': '짧고 분명하게 적어 둘게요. 결제는 판매 대행사 Polar Software, Inc.가 처리해요.',
    'terms.subTitle': 'Pawlit Plus · 월 $5.99 또는 연 $49',
    'terms.sub1': '첫 결제 후 7일 이내에는 전액 환불해 드려요. 결제하신 이메일에서 saemi8007@gmail.com으로 알려주시면 같은 카드로 돌려드려요.',
    'terms.sub2': '7일이 지난 뒤에는 언제든 해지할 수 있어요. 다음 결제부터 청구되지 않고, 이미 낸 기간까지는 그대로 이용하실 수 있어요.',
    'terms.customTitle': '실사 3D 맞춤 제작 · $49 1회',
    'terms.custom1': '제작을 시작하기 전에는 100% 환불해 드려요. saemi8007@gmail.com으로 알려주세요.',
    'terms.custom2': '제작을 시작한 뒤에는 환불되지 않아요.',
    'terms.keep': '기본 추모는 언제나 무료예요: 아이를 언덕에 모시고, 걷고, 촛불과 편지를 남기는 일까지.',
    'terms.contact': '결제에 대해 궁금한 점은 saemi8007@gmail.com으로 알려주세요. 사람이 직접 읽어요.',
    'terms.close': '닫기',
    'pass.demo': '미리 보기 버전이에요 — 실제 결제는 이루어지지 않아요.',
    'pass.polarNote': '결제는 저희 판매 대행사인 Polar가 처리해요. 영수증은 이메일로 가고, 카드 명세서에는 Polar Software, Inc.로 표시돼요.',
    'pass.order': '실사 3D 주문하기',
    'pass.redirect': '결제 창을 새 탭에서 열었어요.',
    'pass.thanks': '고마워요 — 결제가 완료됐어요. 영수증은 이메일로 가요. 하루가 지나도 패스가 열리지 않으면 saemi8007@gmail.com으로 알려주세요.',
    'lic.title': '이미 구독 중이신가요?',
    'lic.sub': 'Pawlit Plus 영수증 메일에 있는 라이선스 키(PAWLIT-…)를 입력해 주세요.',
    'lic.label': '라이선스 키',
    'lic.placeholder': 'PAWLIT-XXXX-XXXX-XXXX',
    'lic.activate': '활성화',
    'lic.checking': '키를 확인하고 있어요…',
    'lic.empty': '영수증에 있는 라이선스 키를 먼저 붙여 넣어 주세요.',
    'lic.invalid': '키를 찾을 수 없거나 더 이상 유효하지 않아요. 영수증 메일을 확인하시고, 계속 안 되면 saemi8007@gmail.com으로 알려 주세요.',
    'lic.expired': '이 키는 {date}에 만료되었어요.',
    'lic.other': '이 키는 Pawlit Plus가 아닌 다른 상품의 키예요.',
    'lic.limited': '이 키는 이미 최대 기기 수에서 사용 중이에요. 예전 기기에서 해제하시거나 saemi8007@gmail.com으로 알려 주세요.',
    'lic.server': '라이선스 서버가 잠시 응답하지 않았어요. 조금 뒤에 다시 시도해 주세요.',
    'lic.offline': '라이선스 서버에 연결하지 못했어요. 연결을 확인하고 다시 시도해 주세요.',
    'lic.ok': '이 기기에서 Pawlit Plus가 켜졌어요. 고마워요.',
    'lic.active': 'Pawlit Plus · 이 기기에서 사용 중',
    'pass.support': '문의',
    'cloud.offline': '공유 언덕에 잠시 닿지 못했어요 — 적어둔 마음은 이 기기에 먼저 쌓아 둘게요.',
    'pass.copy': '초대 링크 복사',
    'pass.copied': '초대 링크를 복사했어요',
    'pass.close': '닫기',
    'pass.customToast': '맞춤 제작 문의는 이 프로토타입에서는 아직 열려 있지 않아요.',
    'pass.customKept': '단건 제작이에요 — 지금 이용 중인 패스는 그대로예요.',
    'san.title': '추모관',
    'san.sub': '언덕 끝, 빛이 머무는 조용한 복도.',
    'san.enter': '추모관 들어가기',
    'san.back': '언덕으로 돌아가기',
    'san.hint': '안치처를 누르면 곁에 앉아볼 수 있어요',
    'san.nicheHint': '안치처를 눌러보세요',
    'san.photo': '사진',
    'san.changePhoto': '사진 바꾸기',
    'san.offer': '무언가 놓아두기',
    'san.offerings': '놓아둔 것들',
    'san.shelf': '단상',
    'san.letter': '편지',
    'san.close': '물러나기',
    'san.focus': '곁에 앉아 있기',
    'san.flowers': '꽃다발',
    'san.treat': '간식·장난감',
    'san.candle': '촛불',
    'san.familyPhoto': '가족사진',
    'san.miniPhoto': '추억',
    'san.tune': '추모관 꾸미기',
    'san.tuneSub': '액자와 유골함, 놓아둘 소품을 골라 나만의 자리를 만들어 보세요.',
    'san.frameStyle': '액자 프레임',
    'san.urnStyle': '유골함',
    'san.decor': '놓아둘 소품',
    'san.decorDefault': '기본 배치',
    'san.decorClear': '전체 내리기',
    'toast.frame': '액자 프레임을 {name}으로 바꿨어요.',
    'toast.urn': '유골함을 {name}으로 바꿨어요.',
    'toast.decorOn': '{name} 소품을 선반에 올렸어요.',
    'toast.decorOff': '{name} 소품을 내렸어요.',
    'toast.decorDefault': '기본 배치로 꾸몄어요.',
    'toast.decorClear': '선반을 비웠어요.',
    'san.leave': '놓기',
    'san.bench': '잠시 머물기',
    'toast.flower': '{name}에게 꽃 한 송이가 피었어요.',
    'toast.treat': '{name}에게 간식이 놓였어요.',
    'toast.msg': '따뜻한 마음이 남겨졌어요.',
    'toast.registered': '{name}, 이제 언덕에 있어요.',
    'toast.candle': '{name}의 촛불이 켜졌어요.',
    'toast.pass': '든든 패스가 열렸어요 — 내려받기와 무제한 사진첩까지.',
    'toast.needPass': '기념 카드는 든든 패스에 포함되어 있어요.',
    'toast.photos': '사진을 이 기기에 저장했어요.',
    'toast.poster': '기념 카드를 내려받는 중…',
    'toast.enter': '추모관으로 들어갑니다…',
    'toast.nicheHint': '안치처를 누르면 아이 곁에 앉을 수 있어요.',
    'hint.enterPrompt': 'E 또는 탭으로 들어가기',
    'hint.nearDoor': '추모관의 문이 빛나고 있어요',
    'common.nickname': '별명',
    'common.flower': '꽃',
    'common.treat': '간식',
    'common.msg': '한마디',
    'intro.kicker': '먼저 여행간 아이들을 위한 자리',
    'intro.title': '포우릿',
    'intro.body': '다리너머, 포우릿은 사랑하는 반려동물의 발자국으로 작은 불빛을 켜 두었어요. 걸어 들어가 곁에 앉아보고, 꽃 한송이를 두고 오세요.',
    'intro.enter': '걸어 들어가기',
    'intro.loading': '포우릿을 깨우는 중…',
    'intro.dragHint': '소리는 꺼져 있어요. 천천히 둘러보세요.',
    'you.tag': '내 아이',
    'you.saved': '이 기기에 저장됨',
    'guest.you': '나',
    'deco.title': '오늘 언덕의 아이들',
    'zone.dog': '강아지 햇살 언덕',
    'zone.cat': '고양이 햇볕 정원',
    'zone.small': '작은 친구들 클로버 숲',
    'zone.hub': '포우릿 광장',
    'zone.label': '어디로 걸어갈까요',
    'zone.here': '지금 이곳',
    'zone.jump': '이곳으로',
    'zone.arrive': '{zone}에 도착했어요.',
    'species.dog': '강아지',
    'species.cat': '고양이',
    'species.rabbit': '토끼',
    'species.hamster': '햄스터',
    'species.bird': '작은 새',
    'reg.species': '아이의 종류',
    'reg.breed': '아이의 모습',
    'reg.memorial': '기억하는 방식',
    'reg.visibility': '공개 범위',
    'reg.privacy1': '아이 사진은 공개 추모관에 보입니다.',
    'reg.privacy2': '사진에 이름표·주소·차량번호처럼 개인을 알 수 있는 정보가 담겼는지 한 번만 확인해 주세요.',
    'reg.privacy3': '보호자나 가족이 나온 사진은 기본 비공개이고, 공개로 바꾸면 누구나 볼 수 있어요.',
    'reg.photoVis': '이 사진 공개 범위',
    'reg.photoVisHint.public': '이 사진은 공개 추모관에 보여요.',
    'reg.photoVisHint.private': '이 사진은 나만 볼 수 있어요. 언덕 어디에도 보이지 않아요.',
    'share.report': '신고',
    'share.report.aria': '이 글 신고하기',
    'share.report.title': '어떤 점이 문제인가요?',
    'share.report.privacy': '개인정보 노출',
    'share.report.abuse': '욕설·비방',
    'share.report.photo': '타인 사진',
    'share.report.other': '기타',
    'share.report.cancel': '그냥 두기',
    'share.report.sent': '고마워요 — 24시간 안에 확인할게요.',
    'share.report.hidden': '확인하는 동안 이 글은 가려 두었어요.',
    'share.report.fail': '보내지 못했어요. saemi8007@gmail.com 으로 알려주세요.',
    'pvis.public': '공개',
    'pvis.private': '비공개',
    'pvis.portrait': '아이 사진',
    'pvis.family': '가족사진',
    'pvis.memory': '추억 사진',
    'pvis.changed': '{k}을(를) {v}로 바꿨어요.',
    'pvis.ownerOnly': '나만 볼 수 있는 사진이에요.',
    'photo.masked': '연락처는 가렸어요',
    'photo.hidNumbers': '개인정보로 보이는 숫자는 가렸어요',
    'photo.tooBig': '12MB가 넘는 사진이에요. 더 작은 사진을 골라주세요.',
    'photo.badType': 'JPEG·PNG·WebP 사진만 올릴 수 있어요.',
    'photo.readFail': '사진을 읽지 못했어요. 다른 사진으로 한 번 더 해주세요.',
    'legal.privacy': '개인정보처리방침',
    'legal.terms': '이용약관',
    'legal.credits': '오픈소스',
    'acct.dangerTitle': '내 데이터와 계정',
    'acct.dangerSub': '삭제하면 이 기기와 계정에 담긴 추모관·사진·글·댓글·쪽지가 모두 지워지고, 되돌릴 수 없어요.',
    'acct.delete': '계정 삭제',
    'acct.deleteSure': '정말 지울까요? 되돌릴 수 없어요.',
    'acct.deleteGo': '지금 모두 삭제',
    'acct.cancel': '그만두기',
    'acct.deleting': '지우는 중이에요…',
    'acct.deleted': '저장된 것이 모두 지워졌어요.',
    'acct.deletedLocal': '이 기기에 저장된 것이 모두 지워졌어요.',
    'acct.failed': '일부를 지우지 못했어요. saemi8007@gmail.com 으로 알려주시면 마무리해 드릴게요.',
    'acct.deleteNote': '계정 삭제 요청이 접수되면 관리자가 즉시 로그인 계정을 지웁니다. 로그인 계정의 이메일까지 지우려면 saemi8007@gmail.com 으로 한 번만 알려주세요.',
    'vis.label': '공개 범위',
    'vis.public': '전체 공개',
    'vis.invite': '초대 전용',
    'vis.private': '나만 보기',
    'vis.hint.public': '언덕에 들어온 누구나 이 자리에 들를 수 있어요.',
    'vis.hint.invite': '초대 링크를 받은 사람만 이 자리를 열 수 있어요.',
    'vis.hint.private': '이 기기(또는 로그인한 계정)에서만 열 수 있어요.',
    'vis.changed': '공개 범위를 {v}(으)로 바꿨어요.',
    'memorial.niche': '추모관 안치',
    'memorial.tree': '기억의 나무',
    'memorial.both': '둘 다',
    'memorial.note': '기억의 나무를 고르면 아이가 놀던 곳에 이름표와 리본이 달린 나무가 자라요.',
    'san.outfit': '언덕에서 입을 옷',
    'outfit.none': '있는 그대로',
    'outfit.raincoat': '노란 우비',
    'outfit.sweater': '포근한 니트',
    'outfit.scarf': '빨간 스카프',
    'outfit.crown': '꽃화관',
    'toast.outfit': '{name}에게 {item}을 입혔어요.',
    'toast.outfitOff': '{name}은 있는 그대로의 모습이에요.',
    'san.urnNote': '아이의 이름이 유골함에 금빛으로 새겨져 있어요.',
    'tree.water': '나무에 물 주기',
    'tree.watered': '{name}의 나무에 물을 주었어요. 꽃잎이 피어나요.',
    'tree.already': '오늘은 이미 물을 주었어요. 내일 또 와 주세요.',
    'tree.sign': '기억의 나무',
    'tree.hint': '나무를 누르면 물을 줄 수 있어요',
    'paws.chip': '발자국',
    'paws.goal': '1,000 발자국',
    'paws.title': '사랑의 발자국',
    'paws.sub': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'paws.how': '발자국은 이렇게 쌓여요',
    'paws.act.guest': '지인 촛불 켜기',
    'paws.howNote': '꽃·물·쓰다듬기·안부·온기 정원의 글과 위로, 지인의 촛불까지 모든 걸음이 +1이에요. 각 걸음은 아이마다 하루 한 번씩 쌓여요.',
    'paws.today': '오늘',
    'paws.total': '함께 모은 발자국',
    'paws.gain': '+1 🐾 사랑의 발자국',
    'paws.capped': '오늘의 발자국은 모두 모았어요. 내일 또 만나요.',
    'paws.bowl': '사료 그릇',
    'paws.donate': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'paws.tab': '발자국',
    'paws.donateState': '{have} / {goal} 발자국 · {left}개 남았어요',
    'paws.donateDone': '1,000발자국이 모였어요.',
    'paws.donateHint': '로그인도 결제도 없이, 여기 남긴 발자국이 모여요.',
    'paws.names': '함께 걸어준 아이들',
    'paws.flowers': '언덕에 핀 들꽃',
    'paws.close': '닫기',
    'paws.remaining': '목표까지 {n} 발자국',
    'paws.done': '첫 목표를 채웠어요. 고마워요.',
    'paws.act.note': '안부 한 줄',
    'paws.act.flower': '꽃 한 송이',
    'paws.act.water': '기억의 나무에 물 주기',
    'paws.act.pet': '곁에 앉아 쓰다듬기',
    'paws.act.visit': '조용한 방문',
    'paws.act.share': '온기 정원에 글·위로',
    'paws.ruleOne': '+1 · 하루 한 번',
    'paws.food.title': '보낸 내역',
    'paws.food.sub': '실제로 보낸 것만 적어 둬요. 보호소 이름과 사료 수량, 보낸 날짜예요.',
    'paws.food.empty': '아직 보낸 기록이 없어요. 발자국이 모이는 중이에요.',
    'paws.food.progress': '{done} / {next} 발자국 · {left}개 남았어요',
    'paws.food.round': '{shelter}',
    'paws.food.bags': '{n}kg',
    'paws.food.bagsMany': '{n}kg',
    'paws.food.at': '{date} 보냄',
    'paws.food.atSoon': '',
    'paws.food.total': '지금까지 {n}번 보냈어요',
    'paws.food.next': '다음 포까지 {n}',
    'share.title': '온기 정원',
    'share.sub': '서로의 마음과 추억을 나누는 공간이에요. 반려가족에 관련된 모든 이야기를 나눌 수 있어요. 서로를 배려하고 아끼는 공간이 되길 바라요.',
    'share.tab.day': '일간',
    'share.tab.week': '주간',
    'share.tab.month': '월간',
    'share.top.title': '지금 가장 따뜻한 이야기',
    'share.top.empty': '아직 이 기간에 나눈 이야기가 없어요.',
    'share.top.badge': '{n}위',
    'share.feed.title': '나눈 이야기',
    'share.count': '이야기 {n} · 마음 {r}',
    'share.compose': '이야기 나누기',
    'share.compose.close': '글상자 접기',
    'share.name': '불리고 싶은 이름',
    'share.name.ph': '예: 보리 언니',
    'share.nameHint': '불리고 싶은 대로 적어 주세요. 보리 언니, 나비 엄마, 코코 오빠처럼요.',
    'share.body.ph': '오늘의 마음이나 아이와의 추억을 나눠 주세요…',
    'share.photo': '사진 첨부',
    'share.photo.change': '사진 바꾸기',
    'share.photo.remove': '빼기',
    'share.avatar': '반려동물 사진',
    'share.avatar.mine': '내 아이 사진',
    'share.avatar.upload': '다른 사진',
    'share.post': '남기기',
    'share.posted': '이야기를 나눴어요. +1 발자국',
    'share.postedAgain': '이야기를 나눴어요.',
    'share.guestName': '다정한 보호자',
    'share.reactions': '리액션',
    'share.needMore': '이름과 이야기를 조금 더 적어 주세요.',
    'share.react.empathy': '공감해요',
    'share.react.comfort': '위로해요',
    'share.react.cute': '귀여워요',
    'share.react.lovely': '사랑스러워요',
    'share.react.miss': '추억해요',
    'share.react.remember': '기억할게요',
    'share.reactToast': '마음이 닿았어요.',
    'share.comments': '댓글',
    'share.comment.ph': '따뜻한 한마디…',
    'share.comment.post': '등록',
    'share.comment.posted': '댓글을 남겼어요. +1 발자국',
    'share.comment.empty': '첫 댓글을 남겨 보세요.',
    'share.mine': '내 이야기',
    'share.justNow': '방금',
    'share.minAgo': '{n}분 전',
    'share.hourAgo': '{n}시간 전',
    'share.dayAgo': '{n}일 전',
    'share.monthAgo': '{n}개월 전',
    'share.building': '온기 정원',
    'share.prompt': '들어가서 이야기 나누기',
    'share.openTray': '온기 정원',
    'share.topGo': '이 이야기 읽기',
    'share.quiet': '서로를 배려하는 말로, 천천히 나눠 주세요.',
    'rest.open': '마음 쉼터',
    'rest.title': '마음 쉼터',
    'rest.sub': '잠시 앉아 보세요. 한 줄을 남기고, 누군가를 위해 촛불을 밝히고, 언덕과 함께 숨을 골라요.',
    'rest.nick': '불리고 싶은 이름',
    'rest.placeholder': '오늘의 마음을 한 줄로…',
    'rest.post': '여기 두고 가기',
    'rest.candle': '촛불',
    'rest.reply': '위로 한마디',
    'rest.replyPh': '짧고 따뜻한 한마디…',
    'rest.candleToast': '촛불을 밝혔어요.',
    'rest.thanks': '마음이 이곳에 머뭅니다.',
    'rest.empty': '첫 마음을 남겨보세요.',
    'rest.bench': '벤치에 앉기',
    'wall.title': '가족 담벼락',
    'wall.sub': '가족끼리 안부를 주고받는 조용한 곳.',
    'wall.tab': '가족 담벼락',
    'wall.placeholder': '가족에게 한마디…',
    'wall.send': '남기기',
    'wall.replyTo': '{who}에게 답글',
    'wall.replyPh': '짧은 답글…',
    'wall.empty': '첫 안부를 남겨보세요.',
    'wall.nick': '이름',
    'wall.posted': '가족 담벼락에 남겼어요.',
    'album.title': '추억 사진첩',
    'album.open': '추억 사진첩',
    'album.sub': '날짜와 한 줄 기억이 함께 담기는 사진첩.',
    'album.free': '무료는 대표 사진 3장',
    'album.pass': '든든 패스는 무제한',
    'album.add': '사진 추가',
    'album.memo': '한 줄 기억',
    'album.memoPh': '그날의 기억을 한 줄로…',
    'album.date': '그날',
    'album.empty': '아직 담긴 사진이 없어요.',
    'album.locked': '무료 사진첩은 3장까지예요. 든든 패스를 열면 무제한으로 담을 수 있어요.',
    'album.count': '{n}장',
    'album.delete': '지우기',
    'album.added': '사진첩에 담았어요.',
    'album.full': '무료 사진첩이 가득 찼어요 — 3장.',
    'album.needPhoto': '먼저 사진을 골라주세요.',
    'audio.title': '오르골',
    'audio.on': '오르골 켜기',
    'audio.off': '음소거',
    'audio.started': '잔잔한 오르골이 흐릅니다.',
    'audio.muted': '언덕이 다시 조용해졌어요.',
    'bench.rest': '벤치에 앉기',
    'hint.click.any': '아이를 눌러보세요',
    'toast.treePlanted': '{name}의 기억의 나무가 자랐어요.',
    'toast.newZone': '{zone} · 친구 {n}명',
    'walk.together': '함께 산책',
    'walk.stay': '곁에 머물기',
    'walk.on': '보호자가 {name} 곁을 함께 걸어요.',
    'walk.off': '보호자가 이 자리에서 {name}을(를) 지켜봐요.',
    'guardian.name': '보호자',
    'pet.stroke': '쓰다듬기',
    'pet.pat': '토닥토닥',
    'pet.again': '한 번 더',
    'pet.memorial': '추모관 보기',
    'pet.close': '카드 닫기',
    'pet.cardHint': '{name} 곁에 앉았어요.',
    'pet.gain': '곁에 앉아 준 마음 +1 🐾',
    'pet.toast': '{name} 곁에 앉았어요.',
    'pet.line.stroke1': '{name}가 손등에 이마를 대고 두 눈을 감았어요.',
    'pet.line.stroke2': '손바닥 아래로 {name}의 숨결이 천천히 오갔어요.',
    'pet.line.stroke3': '{name}가 한숨처럼 아주 천천히 꼬리를 흔들었어요.',
    'pet.line.stroke4': '{name}가 턱을 손바닥에 얹고 가만히 있었어요.',
    'pet.line.stroke5': '“잘 왔어.” {name}가 그런 것 같았어요.',
    'pet.line.stroke6': '가장 부드러운 귀 끝이 손끝에서 접히자, 몸이 조금 기울었어요.',
    'pet.line.pat1': '한 번 토닥이자 {name}가 한쪽 눈을, 이내 두 눈을 떴어요.',
    'pet.line.pat2': '토닥, 토닥. {name}의 고개가 손바닥 쪽으로 기울었어요.',
    'pet.line.pat3': '{name}가 작게 기지개를 켜고, 조금 더 가까이 엎드렸어요.',
    'pet.line.pat4': '천천히 오르내리는 {name}의 등이 손끝에 닿았어요.',
    'pet.line.pat5': '마지막 토닥에 {name}가 발로 바닥을 작게 두드렸어요.',
    'adopt.tab': '새 가족을 기다리는 아이들',
    'adopt.intro': '언덕에서 모은 온기가 실제 가정으로 이어질 수 있도록, 보호소의 소식을 이 모퉁이에 조용히 모아 두었어요.',
    'adopt.seed': '가상 예시 카드',
    'adopt.age': '{n}살 추정',
    'adopt.shelter': '보호소',
    'adopt.region': '지역',
    'adopt.contact': '연결 안내',
    'adopt.contactBody': '방문 상담과 입양 상담은 보호소와 직접 이어집니다. 보호소가 연결된 곳부터 연락처가 이 자리에 함께 표시돼요.',
    'adopt.how': '보호소와 가족이 만나는 방법',
    'adopt.step1': '보호소가 직접 올린 공고에서 아이를 찾아요.',
    'adopt.step2': '조용한 방문 상담을 예약해 한 번 만나요.',
    'adopt.step3': '입양 심사와 가정 방문을 거쳐요.',
    'adopt.step4': '새 가족이 되고, 언덕에도 아이의 자리를 남겨요.',
    'adopt.note': '보호소와 협의가 끝난 곳부터 실제 공고가 이 자리를 대신해요. 지금 보이는 카드는 이 모퉁이의 모습을 보여드리기 위한 가상 예시예요.',
    'adopt.promise': '입양은 작은 생명의 남은 하루를 통째로 맡는 일이에요. 서두르지 않아도 괜찮아요.',
    'adopt.details': '자세히',
    'adopt.close': '접기',

    /* —— v4 — 그리운 버릇, 계절, 촛불, 오늘의 이젤 —— */
    'reg.birth': '아이의 생일 (선택)',
    'reg.habit': '그리운 버릇 한 줄 (선택)',
    'reg.habitPh': '예: 고구마 봉지 소리만 나면 달려오던 아이',
    'san.habit': '그리운 버릇',
    'san.habitEmpty': '{name}의 사소한 버릇 하나를 적어두면, 쓰다듬을 때마다 그 문장이 곁에 와요.',
    'san.habitEdit': '고치기',
    'san.habitSave': '저장',
    'san.habitCancel': '취소',
    'san.birth': '생일',
    'toast.habit': '{name}의 그리운 버릇을 적어두었어요.',
    'pet.habit1': '오늘은 그 버릇이 자꾸 떠올라요 — “{habit}”.',
    'pet.habit2': '한참 쓰다듬다가 문득, “{habit}” — 그때의 모습이 손끝에 닿는 것 같아요.',
    'pet.habit3': '“{habit}” 그 한 가지가 오늘따라 유난히 그리워요.',
    'reply.habit': '그리고 하나 더, 잊지 않고 있어 — “{habit}”. 그 사소한 게 내 하루를 참 부드럽게 만들었어.',

    /* —— 아이의 특성: 아이가 보내는 말의 결 —— */
    'tools.open': '곁들임',
    'tools.title': '아이 곁에서 켜는 작은 것들',
    'trait.label': '아이의 특성',
    'trait.hint': '특성을 고르면 아이가 보내는 말과 계절 안부가 그 아이답게 바뀌어요. 세 개까지 고를 수 있어요.',
    'trait.snack': '간식쟁이',
    'trait.walk': '산책 러버',
    'trait.nap': '잠꾸러기',
    'trait.velcro': '껌딱지',
    'trait.shy': '겁쟁이 (순둥이)',
    'trait.ball': '공놀이 광',
    'trait.sun': '햇살 좋아',
    'san.traits': '아이의 특성',
    'san.traitHint': '고른 특성에 맞춰 아이의 말과 계절 안부가 달라져요.',
    'toast.traits': '{name}의 특성을 담아두었어요.',
    'trait.max': '특성은 세 개까지 고를 수 있어요.',
    'pet.trait.snack1': '{name}가 간식 봉지 소리를 듣고 고개를 번쩍 들었어요. “한 조각만!” 하던 그 눈이에요.',
    'pet.trait.snack2': '{name}가 손바닥을 코로 톡 건드렸어요. “오늘은 뭐 맛있는 거 있어?”',
    'pet.trait.walk1': '{name}가 문 쪽을 보고 다시 네 얼굴을 봐요. “오늘은 어디로 걸을까?”',
    'pet.trait.walk2': '바람에 산책 냄새가 섞이자 {name}의 꼬리가 먼저 반응했어요.',
    'pet.trait.nap1': '{name}가 네 무릎에서 몸을 말고, 금세 잠들었어요.',
    'pet.trait.nap2': '{name}가 큰 하품을 하고 네 옆에 턱을 대고 눈을 감았어요.',
    'pet.trait.velcro1': '어디로 움직여도 {name}가 세 걸음 뒤에 있어요.',
    'pet.trait.velcro2': '{name}가 네 발등에 앞발을 얹고 떨어지지 않으려 해요.',
    'pet.trait.shy1': '{name}가 조금 물러서서 네 손끝을 살짝 핥고, 다시 가까이 왔어요.',
    'pet.trait.shy2': '낯선 소리에 귀를 쫑긋 세우다가, 네 목소리에 이내 몸을 풀었어요.',
    'pet.trait.ball1': '{name}가 공을 물고 와서 네 앞에 툭 내려놓았어요. “한 번만 더!”',
    'pet.trait.ball2': '{name}가 공을 쫓아 언덕을 가로질러 달려갔다가, 숨을 몰아쉬며 돌아왔어요.',
    'pet.trait.sun1': '{name}가 햇살이 드는 자리를 찾아 몸을 길게 늘어뜨렸어요.',
    'pet.trait.sun2': '{name}가 눈을 감고 햇볕을 받고 있어요. 그 자리가 제일 따뜻해 보여요.',
    'reply.trait.snack': '그리고 하나 더 — 간식 봉지 소리만 나면 제일 먼저 달려오던 나였잖아. 오늘은 네 몫까지 맛있게 먹어.',
    'reply.trait.walk': '그리고 하나 더 — 네가 “산책”이라고 말하기 전에 이미 목줄을 물고 있던 나였잖아. 오늘은 좋은 길로 천천히 걸어.',
    'reply.trait.nap': '그리고 하나 더 — 네 무릎이 세상에서 제일 좋은 침대였어. 오늘은 너도 푹 자.',
    'reply.trait.velcro': '그리고 하나 더 — 네가 어디로 가든 세 걸음 뒤에 있던 나야. 지금도 바로 옆에 있어.',
    'reply.trait.shy': '그리고 하나 더 — 나는 조금 겁이 많았지만, 네 손이 있으면 용기가 났어. 오늘도 그 손 기억해.',
    'reply.trait.ball': '그리고 하나 더 — 공 하나만 있으면 하루가 다 즐거웠어. 다음에 만나면 제일 좋은 공으로 한 판 하자.',
    'reply.trait.sun': '그리고 하나 더 — 햇살이 드는 자리를 제일 먼저 찾던 나야. 오늘은 네 창가에도 좋은 빛이 들었으면 좋겠어.',
    'wish.trait.snack.snow': '눈 오는 날엔 따뜻한 군고구마 냄새가 제일 좋았어. 오늘은 뭐 맛있는 거 먹었어?',
    'wish.trait.snack.blossom': '꽃밭 사이로 간식 냄새가 나는 것 같아. 오늘은 맛있는 거 챙겨 먹었어?',
    'wish.trait.snack.calm': '오늘은 바람이 좋아서, 네 손에 있던 그 간식 생각이 났어. 밥은 잘 챙겨 먹고 있어?',
    'wish.trait.walk.snow': '눈길은 내가 먼저 걸어볼게. 미끄러지지 않게, 오늘은 천천히 걸어.',
    'wish.trait.walk.blossom': '꽃이 핀 길을 걷고 있어. 예전처럼 네 옆에 나란히 걷는 것 같아.',
    'wish.trait.walk.calm': '오늘 바람이 딱 산책하기 좋은 날이야. 네 쪽으로 한 걸음 걸어볼게.',
    'wish.trait.nap.snow': '눈 내리는 소리가 포근해서, 오늘은 조금 더 자고 싶어. 너도 푹 자.',
    'wish.trait.nap.blossom': '꽃잎이 내려앉은 풀밭에서 낮잠을 자고 있어. 좋은 꿈 꾸고 있어.',
    'wish.trait.nap.calm': '아무 일 없는 오후가 제일 좋아. 네 무릎에서 자던 그 시간이 그리워.',
    'wish.trait.velcro.snow': '눈이 와도 나는 네 곁이 제일 따뜻해. 오늘은 조금 더 붙어 있을게.',
    'wish.trait.velcro.blossom': '꽃잎이 날려도 나는 네 뒤를 따라가. 어디 가든 세 걸음 뒤에 있을게.',
    'wish.trait.velcro.calm': '오늘도 네 곁에 앉아 있어. 안 보여도 바로 옆이야.',
    'wish.trait.shy.snow': '눈이 와서 살짝 숨었어. 그래도 네가 부르면 용기 내서 나갈게.',
    'wish.trait.shy.blossom': '꽃잎이 톡 떨어질 때마다 조금 놀라. 그래도 네 손이 있으면 괜찮아.',
    'wish.trait.shy.calm': '조용한 날은 내가 제일 좋아하는 날이야. 네 옆에 가만히 있을게.',
    'wish.trait.ball.snow': '눈 뭉치를 공처럼 굴려봤어. 네가 던져주면 끝까지 쫓아갈 텐데.',
    'wish.trait.ball.blossom': '꽃잎이 공처럼 날아가서 자꾸 쫓아가게 돼. 오늘도 신나!',
    'wish.trait.ball.calm': '공 하나만 있으면 하루가 다 즐거워. 네가 던져주던 그 손이 생각나.',
    'wish.trait.sun.snow': '눈은 차갑지만 햇살은 따뜻해. 네 창가 자리처럼 좋은 자리를 찾았어.',
    'wish.trait.sun.blossom': '햇살이 좋아서 꽃밭 한가운데에 누워 있어. 너도 여기 앉아 있을래?',
    'wish.trait.sun.calm': '오늘 햇살이 네 손등 같아서, 눈을 감고 한참 있었어.',
    'season.label': '계절',
    'season.calm': '평온한 날',
    'season.calmSub': '잔잔한 바람, 그대로의 언덕',
    'season.snow': '첫눈 오는 날',
    'season.snowSub': '은은한 눈송이가 내려와요',
    'season.blossom': '봄꽃 날',
    'season.blossomSub': '꽃잎이 조용히 흩날려요',
    'season.chipTitle': '계절과 기념일',
    'season.title': '계절과 기념일',
    'season.sub': '언덕의 날씨를 바꾸고, 아이가 오늘 남긴 쪽지를 열어 보세요.',
    'season.pick': '오늘 언덕의 표정',
    'season.changed': '언덕이 {season}이 되었어요.',
    'season.noteTitle': '오늘의 언덕 소식',
    'season.openNote': '쪽지 열어 보기',
    'season.close': '닫기',
    'season.anniv.none': '오늘은 아주 평온한 날이에요. 그래도 아이들은 오늘도 언덕에 있어요.',
    'season.anniv.birth': '{name}의 생일',
    'season.anniv.cross': '다리를 건넌 날 · {name}',
    'season.anniv.plain': '오늘 하루 조용히 떠올린 아이',
    'season.anniv.next': '곧 다가오는 기념일 · {name} · {days}일 뒤',
    'season.anniv.today': '오늘이 바로 그날이에요',
    'wish.kicker': '{season}에 실려 온 쪽지',
    'wish.sign': '— 언덕에서 뛰노는 {name}',
    'wish.close': '간직할게요',
    'wish.memorial': '추모관 보기',
    'wish.birth': '오늘은 내 생일이야. 이 세상에 나를 보내줘서 고마워. 그 하루가 내 삶을 통째로 바꿔 놓았어.',
    'wish.cross': '오늘은 내가 다리를 건넌 날이야. 마지막으로 나눈 인사, 나는 아직 기억해. 오늘은 조금 더 천천히, 같이 있어줘.',
    'wish.note.snow1': '오늘 춥다며? 따뜻하게 입고 다녀. 나는 이 언덕이 제일 따뜻해서 걱정 말고.',
    'wish.note.snow2': '첫눈이 왔어. 예전처럼 창가에 앉아 한참을 봤어. 네 자리는 그대로 비워 두었어.',
    'wish.note.snow3': '발이 시리지 않게 양말 꼭 챙겨. 나는 눈밭을 마음껏 뛰어다닐게.',
    'wish.note.blossom1': '꽃이 피었어. 네가 좋아하던 그 자리에 내가 먼저 앉아 있어.',
    'wish.note.blossom2': '오늘 바람이 따뜻해서, 네 털 냄새가 생각났어. 좋은 봄이야.',
    'wish.note.blossom3': '꽃잎이 날릴 때마다 네가 뛰어오는 것 같아. 천천히 걸어도 괜찮아.',
    'wish.note.calm1': '오늘은 바람이 좋아서, 네가 웃는 얼굴이 자꾸 생각났어. 잘 지내지?',
    'wish.note.calm2': '아무 일도 없는 하루가 제일 좋더라. 너와 걷던 그런 날들처럼.',
    'wish.note.calm3': '밥은 잘 챙겨 먹고 있어? 나는 여기서 잘 먹고 잘 자고 있어.',
    'candle.open': '1분 촛불',
    'candle.title': '밤 1분 촛불',
    'candle.line': '오늘도 많이 보고 싶었죠. 이제 푹 쉬어요.',
    'candle.line2': '잘 쉬었어요. 오늘 하루도 충분히 사랑했어요.',
    'candle.breathIn': '천천히 들이쉬어요',
    'candle.breathOut': '조금 더 길게 내쉬어요',
    'candle.done': '촛불은 천천히 사그라들고, 마음은 그대로 남아요',
    'candle.music': '오르골 함께 듣기',
    'candle.musicOn': '오르골 켜짐',
    'candle.close': '천천히 닫기',
    'candle.hint': '60초의 조용한 시간이에요. 언제든 닫아도 괜찮아요.',
    'candle.toast': '당신을 위한 조용한 1분이에요.',
    'easel.chip': '오늘의 이젤',
    'easel.kicker': '오늘의 이젤',
    'easel.meta.birth': '오늘은 {name}의 생일이에요',
    'easel.meta.cross': '오늘은 다리를 건넌 날이에요 · {name}',
    'easel.meta.plain': '오늘은 이 아이를 조용히 떠올려요',
    'easel.line': '나무 이젤에 하루 한 아이의 사진을 조용히 올려두어요. 들어온 사람은 누구나 작은 빛 하나를 보탤 수 있어요.',
    'easel.count': '{n}명이 함께 기억하고 있어요',
    'easel.light': '함께 기억할게요',
    'easel.lit': '오늘의 촛불을 밝혔어요',
    'easel.thanks': '{name} 곁에 작은 빛이 하나 더 켜졌어요. 고마워요.',
    'easel.next': '다음 기념일 · {name} · {days}일 뒤',
    'easel.memorial': '이 아이의 자리 보기',
    'easel.close': '물러나기',
    'easel.toast': '이젤의 촛불이 하나 더 켜졌어요.',
    'easel.oneADay': '촛불은 하루에 한 번, 조용히.',

    /* —— v8 — 바깥 날씨, 마음 우체통, 함께 빛나는 밤 —— */
    'wx.title': '언덕의 날씨',
    'wx.sub': '바깥에 정말 비나 눈이 오는 날이면 아이 정원에도 잔잔한 비나 눈이 내려요. 어떤 날씨든 여기서 미리 보여드릴 수 있어요.',
    'wx.mode.actual': '실제 날씨',
    'wx.mode.actualSub': '오늘 바깥 하늘을 따라가요',
    'wx.mode.rain': '비 오는 날',
    'wx.mode.rainSub': '잔잔한 비를 미리 보기',
    'wx.mode.snow': '눈 오는 날',
    'wx.mode.snowSub': '부드러운 눈을 미리 보기',
    'wx.mode.calm': '맑은 날',
    'wx.mode.calmSub': '비도 눈도 내리지 않아요',
    'wx.rainNote': '오늘 바깥에도 비가 와서, 아이 정원에도 잔잔한 비가 내려요.',
    'wx.snowNote': '오늘 바깥에도 눈이 와서, 아이 정원에도 소복이 눈이 내려요.',
    'wx.clearNote': '오늘 바깥은 맑아요. 정원도 환하고 조용해요.',
    'wx.unknownNote': '오늘 정원은 조용해요.',
    'wx.live': '실시간 날씨 · Open-Meteo',
    'wx.sample': '미리 보기',
    'wx.locating': '지금 있는 곳을 찾는 중…',
    'wx.here': '지금 있는 곳의 하늘을 보고 있어요',
    'wx.seoul': '서울의 하늘을 보고 있어요',
    'wx.locBtn': '내 위치로 확인',
    'wx.locDenied': '위치를 쓰지 않아서 서울의 하늘로 보여드릴게요.',
    'wx.changed': '정원에 {weather} 내려요.',
    'wx.open': '날씨 바꾸기',
    'wx.calmDown': '잔잔하게',
    'wx.label': '날씨',
    'wx.rain': '비가',
    'wx.snow': '눈이',
    'wx.clear': '맑은 하늘',
    'mb.chip': '마음 우체통',
    'mb.chipTitle': '다른 보호자가 남긴 따뜻한 한 줄',
    'mb.btn': '마음 우체통',
    'mb.title': '마음 우체통',
    'mb.sub': '다른 보호자가 이름 없이 남긴 따뜻한 한 줄이에요. 쓴 사람에 대해서는 아무것도 보이지 않고, 오직 그 말만 남아요.',
    'mb.received': '도착한 편지',
    'mb.empty': '아직 도착한 편지가 없어요. 첫 편지는 늘 어깨에 손을 얹어주는 것 같아요.',
    'mb.sendTitle': '따뜻한 한 줄 보내기',
    'mb.sendSub': '이름 없이 전해져요. 말만 남습니다.',
    'mb.target': '{name}에게',
    'mb.placeholder': '이 보호자에게 전하고 싶은 짧은 한 줄…',
    'mb.send': '조용히 보내기',
    'mb.sent': '따뜻한 한 줄이 전해졌어요.',
    'mb.anon': '이름 없는 보호자로부터',
    'mb.mine': '내가 보낸 편지',
    'mb.count': '{n}통의 편지',
    'mb.countOne': '{n}통의 편지',
    'mb.presetLabel': '이런 문장은 어때요',
    'mb.tooShort': '조금만 더 길게, 따뜻한 한 문장이면 좋아요.',
    'mb.blocked': '링크나 전할 수 없는 말이 들어 있어요. 조금만 다르게 적어주세요.',
    'mb.saveImage': '편지지 이미지로 저장',
    'mb.saved': '편지지 이미지를 저장하고 있어요…',
    'mb.emptyLetter': '먼저 한 줄을 적어주세요.',
    'mb.privacy': '편지는 오직 말뿐이에요 — 이름도, 계정도, 사진도 없어요.',
    'mb.foot': '이름 없이 놓고 간 편지들이 {name} 곁에 모였어요.',
    'mb.paperKicker': '이름 없이 놓고 간 편지',
    'mb.paperFoot': '마음 우체통에 놓고 간 글',
    'mb.openFor': '{name}에게 온 편지',
    'mb.focusSend': '{name}에게 한 줄 쓰기',
    'festive.chip': '함께 빛나는 밤',
    'festive.short': '함께 빛나는 밤',
    'festive.on': '불 켜짐',
    'festive.off': '불 꺼짐',
    'festive.title': '함께 빛나는 밤',
    'festive.sub': '12월과 1월 초, 언덕과 숲에 따뜻한 금빛 불빛이 켜져요. 보호자들이 켠 촛불 하나하나가 밤하늘에 모여 하나의 별이 됩니다.',
    'festive.auto': '시즌에만 (12월 1일 ~ 1월 6일)',
    'festive.onOpt': '지금 켜기',
    'festive.offOpt': '지금은 끄기',
    'festive.gathered': '오늘 밤, {n}개의 불빛이 하늘에 모였어요.',
    'festive.gatheredOne': '오늘 밤, {n}개의 불빛이 하늘에 모였어요.',
    'festive.toastOn': '언덕에 불이 켜졌어요 — 함께 빛나는 밤.',
    'festive.toastOff': '밤의 불빛이 잠시 쉬어가요.',
    'festive.label': '함께 빛나는 밤',
    'festive.badge': '시즌',

    /* v10 — 선택형 계정: 다른 기기에서도 내 아이 이어서 관리하기 */
    'account.open': '로그인',
    'account.signedInPlain': '로그인됨',
    'account.signedInAria': '{email} 계정으로 로그인됨',
    'account.kicker': '선택 사항',
    'account.title': '다른 기기에서도 이어서',
    'account.sub': '로그인하지 않아도 모든 기능을 지금처럼 쓸 수 있어요. 내가 등록한 아이를 다른 휴대폰·컴퓨터에서도 이어서 관리하고 싶을 때만 로그인하세요.',
    'account.inSub': '이 기기에서 로그인되어 있어요. 다른 휴대폰·컴퓨터에서 같은 이메일로 로그인하면 이 아이들이 그대로 보여요.',
    'account.emailLabel': '이메일',
    'account.emailPh': 'you@example.com',
    'account.send': '로그인 링크 받기',
    'account.sending': '보내는 중…',
    'account.privacy': '이메일은 로그인에만 쓰여요. 다른 방문자에게는 보이지 않아요.',
    'account.or': '또는',
    'account.kakao': '카카오로 계속하기',
    'account.sent': '{email} 로 로그인 링크를 보냈어요.',
    'account.sentHint': '메일함에서 로그인 링크를 눌러주세요. 다시 이 언덕으로 돌아와요. 메일이 보이지 않으면 스팸함도 확인해 주세요.',
    'account.resend': '다시 보내기',
    'account.ownerNote': '이 브라우저에서 만든 아이는 이 계정에 이어져 있어요.',
    'account.logout': '로그아웃',
    'account.close': '닫기',
    'account.invalidEmail': '이메일 주소를 다시 확인해 주세요.',
    'account.rateLimited': '방금 링크를 너무 여러 번 보냈어요. 몇 분 뒤에 다시 시도해 주세요.',
    'account.sendFailed': '링크를 보내지 못했어요. 잠시 뒤에 다시 시도해 주세요.',
    'account.needCloud': '지금은 이 기기에만 저장하고 있어요.',
    'account.signedInToast': '{email} 계정으로 로그인했어요. 내 아이들이 여기에 있어요.',
    'account.claimed': '이 기기에서 등록한 아이 {n}마리를 계정에 연결했어요.',
    'account.loggedOut': '로그아웃했어요. 이 기기의 아이들은 그대로 남아 있어요.',
    'account.authError': '로그인 링크가 만료되었거나 이미 사용되었어요. 새 링크를 받아주세요.'
  }
};

/* ------------------------------------------------------------
   The overseas wording (2026-12-05).

   Outside Korea the pawprints are only what they are here on the hill:
   footsteps a guardian and a companion take together. No donation
   promise, no planting, no environmental claim travels with them —
   those sentences belong to the Korean page alone, and this table is
   where the overseas page says something else instead.

   Only the words change. The counter, the free candle, the invitation
   and the 30-paw thank-you are exactly the same, and this table is
   consulted only when the page is opened from outside Korea.
   ------------------------------------------------------------ */
RH.I18N_TREE = {
  en: {
    'relay.donate': 'Every 1,000 pawprints is a mark of the walk we take together.',
    'relay.sub': 'A single candle adds one more pawprint to the walk.',
    'invite.message': 'Please remember our baby with us.\n\nLight a candle at the link below — a flower opens in their garden, and one more pawprint joins the walk we take together.\n{url}',
    'pass.sub': 'Basic remembrance is free, always. The Steady Pass keeps Pawlit\u2019s servers and security running.',
    'pass.pr3': 'Your support keeps the hill open and looked after.',
    'pass.r1': 'Pawlit Plus · full refund within 7 days of your first payment. Write to saemi8007@gmail.com and we refund the same card.',
    'pass.r2': 'After 7 days, cancel at any time — billing stops from the next payment and the pass stays open until the end of the period you paid for.',
    'pass.r3': 'Real 3D portrait ($49): 100% refund before we begin the work; once the work has started it is no longer refundable.',
    'pass.r4': 'Refunds return to the card you paid with, usually within 3–5 business days.',
    'paws.sub': 'One small step at a time, left here beside them.',
    'paws.bowl': 'The pawprints we keep',
    'paws.donate': 'Every pawprint is a step taken beside them.',
    'paws.donateDone': '1,000 pawprints have gathered here.',
    'paws.donateHint': 'No sign-in and no fee: the pawprints are left here, quietly.',
    'thanks.body': 'Thirty pawprints have gathered for this companion — thirty steps taken beside them. Here is a small gift: a month with no photo limit, so you can keep more of them close.',
    /* the invitation flower — a friend's first candle opens one in the garden */
    'flower.stripOne': '1 flower from a friend',
    'flower.strip': '{n} flowers from friends',
    'flower.inviteNoteOne': 'A friend\u2019s first candle opens a flower in {name}\u2019s garden. 1 so far.',
    'flower.inviteNote': 'A friend\u2019s first candle opens a flower in {name}\u2019s garden. {n} so far.',
    'flower.inviteNoteNone': 'A friend\u2019s first candle opens a flower in {name}\u2019s garden.',
    'flower.bloomToast': 'A flower opened in {name}\u2019s garden 🌸',
    'flower.guestLine': 'The flower from your first visit is open in {name}\u2019s garden.'
  },
  ko: {
    'relay.donate': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'relay.sub': '촛불 하나가 이 아이의 발자국이 돼요.',
    'invite.message': '우리 아이를 함께 기억해 주세요.\n\n아래 링크에서 촛불을 켜주시면 아이의 정원에 꽃이 피고, 발자국이 하나 더 쌓여요.\n{url}',
    'pass.sub': '기본 추모는 언제나 무료예요. 든든 패스는 포우릿의 서버와 보안을 지켜요.',
    'pass.pr3': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'pass.r1': 'Pawlit Plus 구독 · 첫 결제 후 7일 이내 전액 환불. saemi8007@gmail.com으로 알려주시면 같은 카드로 돌려드려요.',
    'pass.r2': '7일이 지난 뒤에는 언제든 해지할 수 있어요 — 다음 결제부터 청구되지 않고, 이미 낸 기간까지는 그대로 이용해요.',
    'pass.r3': '실사 3D 맞춤 제작($49) · 제작 착수 전 100% 환불, 착수 뒤에는 환불되지 않아요.',
    'pass.r4': '환불은 결제한 카드로 영업일 기준 3~5일 안에 돌아가요.',
    'paws.sub': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'paws.bowl': '모으는 발자국',
    'paws.donate': '1,000발자국이 모이면 보호소에 사료를 보내요.',
    'paws.donateDone': '1,000발자국이 모였어요.',
    'paws.donateHint': '로그인도 결제도 없이, 여기 남긴 발자국이 모여요.',
    'thanks.body': '한 아이의 발자국이 서른 개 모였어요 — 그 아이 곁에서 걸은 서른 걸음이에요. 한 달 동안 사진 제한 없이 마음을 더 담으실 수 있게 작은 선물을 드릴게요.',
    'flower.stripOne': '지인이 피운 꽃 1송이',
    'flower.strip': '지인이 피운 꽃 {n}송이',
    'flower.inviteNoteOne': '지인이 처음 촛불을 켜면 {name}의 정원에 꽃이 피어요. 지금 1송이.',
    'flower.inviteNote': '지인이 처음 촛불을 켜면 {name}의 정원에 꽃이 피어요. 지금 {n}송이.',
    'flower.inviteNoteNone': '지인이 처음 촛불을 켜면 {name}의 정원에 꽃이 피어요.',
    'flower.bloomToast': '{name}의 정원에 꽃이 피었어요 🌸',
    'flower.guestLine': '첫 방문에 피운 꽃이 {name}의 정원에 피어 있어요.'
  }
};

/* species — each one has its own outdoor zone and its own set of shapes */
RH.SPECIES = [
  { id: 'dog',     emoji: '🐶', ko: '강아지',   en: 'Dog',         zone: 'dog',   furs: ['cream', 'apricot', 'caramel', 'chocolate', 'silver', 'white', 'honey'], scale: 1.15 },
  { id: 'cat',     emoji: '🐱', ko: '고양이',   en: 'Cat',         zone: 'cat',   furs: ['silver', 'charcoal', 'white', 'caramel', 'cream', 'honey'], scale: 1.05 },
  { id: 'rabbit',  emoji: '🐰', ko: '토끼',     en: 'Rabbit',      zone: 'small', furs: ['white', 'cream', 'silver', 'charcoal'], scale: 0.98 },
  { id: 'hamster', emoji: '🐹', ko: '햄스터',   en: 'Hamster',     zone: 'small', furs: ['honey', 'cream', 'caramel', 'white'], scale: 0.72 },
  { id: 'bird',    emoji: '🦜', ko: '작은 새',  en: 'Little bird', zone: 'small', furs: ['silver', 'white', 'cream', 'charcoal'], scale: 0.82 }
];

RH.speciesOf = id => RH.SPECIES.find(s => s.id === id) || RH.SPECIES[0];

/* breed / silhouette presets — share shape keys with the 3D builder */
RH.BREEDS = [
  { id: 'maltese',  sp: 'dog', en: 'Maltese',        ko: '말티즈',   ears: 'floppy',  tail: 'plume',  fluffy: 1.0, len: 0.92, leg: 0.86, head: 1.08 },
  { id: 'poodle',   sp: 'dog', en: 'Toy Poodle',     ko: '푸들',     ears: 'drop',    tail: 'plume',  fluffy: 1.15, len: 0.95, leg: 1.02, head: 0.96 },
  { id: 'jindo',    sp: 'dog', en: 'Jindo · Shiba',  ko: '진도·시바', ears: 'pointy',  tail: 'curl',   fluffy: 0.45, len: 1.02, leg: 0.96, head: 1.02 },
  { id: 'retriever',sp: 'dog', en: 'Retriever',      ko: '리트리버', ears: 'longdrop',tail: 'long',   fluffy: 0.35, len: 1.22, leg: 1.08, head: 1.1 },
  { id: 'dachshund',sp: 'dog', en: 'Dachshund',      ko: '닥스훈트', ears: 'longdrop',tail: 'thin',   fluffy: 0.2,  len: 1.62, leg: 0.58, head: 1.02 },
  { id: 'beagle',   sp: 'dog', en: 'Beagle',         ko: '비글',     ears: 'longdrop',tail: 'thin',   fluffy: 0.25, len: 1.1,  leg: 0.82, head: 1.08 },
  { id: 'terrier',  sp: 'dog', en: 'Terrier',        ko: '테리어',   ears: 'perky',   tail: 'thin',   fluffy: 0.55, len: 0.95, leg: 0.9,  head: 1.0 },
  { id: 'koshort',  sp: 'cat', en: 'Korean shorthair', ko: '코리안 숏헤어', ears: 'catpointy', tail: 'catlong',  fluffy: 0.45, len: 1.0,  leg: 0.98, head: 1.05 },
  { id: 'munchkin', sp: 'cat', en: 'Munchkin',       ko: '먼치킨',   ears: 'catpointy', tail: 'catlong',  fluffy: 0.4,  len: 1.0,  leg: 0.68, head: 1.08 },
  { id: 'persian',  sp: 'cat', en: 'Persian',        ko: '페르시안', ears: 'cattiny',   tail: 'catplume', fluffy: 1.2,  len: 0.96, leg: 0.86, head: 1.14 },
  { id: 'lop',      sp: 'rabbit', en: 'Lop-eared rabbit', ko: '롭이어 토끼', ears: 'lop',      tail: 'pom', fluffy: 1.15, len: 1.0, leg: 0.78, head: 1.08 },
  { id: 'dutch',    sp: 'rabbit', en: 'Dutch rabbit', ko: '더치 토끼', ears: 'rabbitup', tail: 'pom', fluffy: 0.65, len: 1.02, leg: 0.96, head: 1.0 },
  { id: 'golden',   sp: 'hamster', en: 'Golden hamster', ko: '골든 햄스터', ears: 'tiny', tail: 'nub', fluffy: 1.05, len: 0.96, leg: 0.6, head: 1.12 },
  { id: 'djungarian', sp: 'hamster', en: 'Djungarian hamster', ko: '드워프 햄스터', ears: 'tiny', tail: 'nub', fluffy: 0.9, len: 0.9, leg: 0.55, head: 1.14 },
  { id: 'budgie',   sp: 'bird', en: 'Budgie',        ko: '잉꼬',     ears: 'none', tail: 'feather', fluffy: 0.25, len: 0.92, leg: 0.92, head: 1.0 },
  { id: 'lovebird', sp: 'bird', en: 'Lovebird',      ko: '모란앵무', ears: 'none', tail: 'feather2', fluffy: 0.3, len: 1.0, leg: 0.86, head: 1.06 }
];

RH.breedsFor = sp => RH.BREEDS.filter(b => b.sp === (sp || 'dog'));
RH.breedOf = id => RH.BREEDS.find(b => b.id === id) || RH.BREEDS[0];

/* 3D coats & accessories, worn on the companion as it runs */
RH.OUTFITS = [
  { id: 'none',     emoji: '🐾', ko: '있는 그대로', en: 'As they are',   swatch: '#EBDCC8' },
  { id: 'raincoat', emoji: '🧥', ko: '노란 우비',   en: 'Yellow raincoat', swatch: '#F2C53D' },
  { id: 'sweater',  emoji: '🧶', ko: '포근한 니트', en: 'Knit sweater',  swatch: '#F3C9C4' },
  { id: 'scarf',    emoji: '🧣', ko: '빨간 스카프', en: 'Red scarf',     swatch: '#D9554F' },
  { id: 'crown',    emoji: '🌸', ko: '꽃화관',      en: 'Flower crown',  swatch: '#F7D7E3' }
];

RH.GUARDIANS = [
  { id: 'mom',     ko: '엄마',  en: 'Mom' },
  { id: 'dad',     ko: '아빠',  en: 'Dad' },
  { id: 'sister',  ko: '언니',  en: 'Sister' },
  { id: 'brother', ko: '오빠',  en: 'Brother' },
  { id: 'family',  ko: '가족',  en: 'Family' }
];

RH.FURS = [
  { id: 'cream',     hex: '#F2D9B8', shade: '#E0BE93', en: 'Cream',     ko: '크림' },
  { id: 'white',     hex: '#FBF6EC', shade: '#EADFCD', en: 'Ivory',     ko: '아이보리' },
  { id: 'apricot',   hex: '#EBB183', shade: '#D4915F', en: 'Apricot',   ko: '애프리콧' },
  { id: 'caramel',   hex: '#C98A5A', shade: '#A96C40', en: 'Caramel',   ko: '캐러멜' },
  { id: 'chocolate', hex: '#8B5E3C', shade: '#6E462B', en: 'Chocolate', ko: '초코' },
  { id: 'silver',    hex: '#C3C6CE', shade: '#A3A7B2', en: 'Silver',    ko: '실버' },
  { id: 'charcoal',  hex: '#6B6570', shade: '#514C58', en: 'Charcoal',  ko: '차콜' },
  { id: 'honey',     hex: '#E8C07A', shade: '#CFA158', en: 'Honey',     ko: '허니' }
];

/* ============================================================
   Their traits — the small things that make each companion
   sound like themselves in the words they send.
   `habit` is the only free text column the shared database has,
   so traits travel with it in a tiny envelope (see below) and an
   older row without one simply reads back as "no traits".
   ============================================================ */
RH.TRAITS = [
  { id: 'snack',  ico: '🍠', ko: '간식쟁이',       en: 'Treat lover' },
  { id: 'walk',   ico: '🐾', ko: '산책 러버',       en: 'Walk lover' },
  { id: 'nap',    ico: '😴', ko: '잠꾸러기',       en: 'Nap lover' },
  { id: 'velcro', ico: '🧸', ko: '껌딱지',         en: 'Velcro baby' },
  { id: 'shy',    ico: '🍃', ko: '겁쟁이 (순둥이)', en: 'Gentle & shy' },
  { id: 'ball',   ico: '🎾', ko: '공놀이 광',       en: 'Ball chaser' },
  { id: 'sun',    ico: '☀️', ko: '햇살 좋아',       en: 'Sun seeker' }
];

RH.traitById = function (id) {
  return RH.TRAITS.find(t => t.id === id) || null;
};

/* three at most, in the order they were picked */
RH.cleanTraits = function (list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(id => {
    if (RH.TRAITS.some(t => t.id === id) && out.indexOf(id) < 0 && out.length < 3) out.push(id);
  });
  return out;
};

/* the habit column carries: [[pawt:snack,walk]]the habit itself */
RH.TRAIT_MARK = '[[pawt:';
RH.encodeHabit = function (habit, traits) {
  const t = RH.cleanTraits(traits);
  const text = String(habit == null ? '' : habit).trim();
  if (!t.length) return text || null;
  return (RH.TRAIT_MARK + t.join(',') + ']]' + text).slice(0, 120);
};
RH.decodeHabit = function (value) {
  const raw = String(value == null ? '' : value);
  if (raw.indexOf(RH.TRAIT_MARK) !== 0) return { habit: raw, traits: [] };
  const end = raw.indexOf(']]', RH.TRAIT_MARK.length);
  if (end < 0) return { habit: raw, traits: [] };
  const ids = raw.slice(RH.TRAIT_MARK.length, end).split(',').filter(Boolean);
  return { habit: raw.slice(end + 2), traits: RH.cleanTraits(ids) };
};

RH.SAMPLE_TRAITS = {
  bori: ['velcro', 'walk'],
  mochi: ['velcro', 'nap'],
  coco: ['ball', 'snack'],
  sunny: ['ball', 'velcro'],
  luna: ['shy', 'sun'],
  tofu: ['snack', 'walk'],
  nabi: ['sun', 'nap'],
  momo: ['nap', 'velcro'],
  bomi: ['nap', 'velcro'],
  dalkom: ['snack', 'nap'],
  nuri: ['sun', 'velcro']
};

/* ============================================================
   v13 — 여러 관: the sanctuary is a real columbarium corridor.
   Each hall keeps 1,000 places in ten bays (A~J), five tiers high,
   ten places along the corridor on each of the two walls, its own
   calm light, and a name.
   ============================================================ */
RH.SLOTS_PER_HALL = 1000;
RH.COLUMBARIUM = {
  bays: 10,            // A열 ~ J열 — one bay of the corridor each
  tiers: 5,            // five rows of places, floor to cornice
  perRow: 10,          // places along the corridor in one bay, per wall
  perWall: 50,         // tiers × perRow
  perBay: 100,         // both walls of one bay
  cellW: 0.60, cellH: 0.52, cellD: 0.30,
  pitchX: 0.66,        // along the corridor
  pitchY: 0.62,        // up the wall
  bayLen: 6.6,         // perRow × pitchX
  wallX: 2.05,         // the face of the places, either side of the centre line
  baseY: 1.02,         // centre of the lowest tier
  z0: -10.9,           // the near edge of A열 (the vestibule doorway)
  height: 4.45,
  walkHalf: 1.45       // the visitor never steps inside the places
};
RH.COLUMBARIUM.length = RH.COLUMBARIUM.bays * RH.COLUMBARIUM.bayLen;
RH.COLUMBARIUM.endZ = RH.COLUMBARIUM.z0 - RH.COLUMBARIUM.length;
RH.cellOf = function (index) {
  const C = RH.COLUMBARIUM;
  const total = C.bays * C.perBay;
  let i = Math.floor(Number(index) || 0) % total;
  if (i < 0) i += total;
  const bay = Math.floor(i / C.perBay);
  const within = i % C.perBay;
  const side = within < C.perWall ? -1 : 1;      // -1 left wall, +1 right wall
  const k = within % C.perWall;
  const tier = Math.floor(k / C.perRow);
  const pos = k % C.perRow;
  const num = (side < 0 ? 0 : C.perWall) + tier * C.perRow + pos + 1; // 1 ~ 100 in the bay
  return {
    index: i, bay: bay, letter: String.fromCharCode(65 + bay),
    side: side, tier: tier, pos: pos, num: num,
    x: side * C.wallX,
    y: C.baseY + tier * C.pitchY,
    z: C.z0 - bay * C.bayLen - (pos + 0.5) * C.pitchX,
    rotY: side < 0 ? Math.PI / 2 : -Math.PI / 2
  };
};
RH.seatLabel = function (index, lang) {
  const c = RH.cellOf(index);
  const num = String(c.num).padStart(3, '0');
  return lang === 'en'
    ? ('Bay ' + c.letter + ' · ' + num)
    : (c.letter + '\uc5f4 ' + num + '\ubc88');
};
RH.seatShort = function (index) {
  const c = RH.cellOf(index);
  return c.letter + '-' + String(c.num).padStart(3, '0');
};
RH.HALLS = [
  {
    id: 'hall1', ko: '햇살마루관', en: 'Sunlit Floor', no: { ko: '1관', en: 'Hall 1' },
    line: { ko: '아침 햇살이 가장 먼저 드는 마루', en: 'the floor where the morning sun arrives first' },
    wall: '#FFF6E7', floor: '#FBF3E5', light: '#FFE7C2', accent: '#E7B37C'
  },
  {
    id: 'hall2', ko: '별빛정원관', en: 'Starlit Garden', no: { ko: '2관', en: 'Hall 2' },
    line: { ko: '밤에도 작은 별이 머무는 정원', en: 'a garden where a small star stays at night' },
    wall: '#F1F0F7', floor: '#F4F2F7', light: '#E4E0F2', accent: '#A9A3C9'
  },
  {
    id: 'hall3', ko: '무지개언덕관', en: 'Rainbow Hill', no: { ko: '3관', en: 'Hall 3' },
    line: { ko: '무지개가 걸린 언덕을 닮은 방', en: 'a room that keeps the shape of the rainbow hill' },
    wall: '#FFF3EC', floor: '#FCF2EA', light: '#FFDCC9', accent: '#E2A08E'
  },
  {
    id: 'hall4', ko: '포근한숲관', en: 'Cozy Wood', no: { ko: '4관', en: 'Hall 4' },
    line: { ko: '나무 그늘처럼 조용한 자리', en: 'a place as quiet as the shade of a tree' },
    wall: '#F4F6EC', floor: '#F5F6EE', light: '#E6EBD3', accent: '#9FB27E'
  }
];
RH.hallKey = function (key) {
  return RH.HALLS.some(h => h.id === key) ? key : 'hall1';
};
RH.hallOf = function (d) { return RH.hallKey(d && d.hall); };
RH.hallById = function (key) { return RH.HALLS.find(h => h.id === RH.hallKey(key)); };
RH.hallName = function (key, lang) {
  const h = RH.hallById(key);
  return lang === 'en' ? (h.no.en + ' · ' + h.en) : (h.no.ko + ' · ' + h.ko);
};
RH.hallShort = function (key, lang) {
  const h = RH.hallById(key);
  return lang === 'en' ? h.no.en : h.no.ko;
};

RH.SAMPLE_DOGS = [
  {
    id: 'bori', name: 'Bori', nameKo: '보리', breed: 'jindo', styleIndex: 2,
    hall: 'hall1',
    fur: '#F2D9B8', shade: '#E0BE93',
    date: '2024-03-12',
    nick: { en: 'the one who met every sunrise at the gate', ko: '매일 아침 문 앞에서 해를 맞던 아이' },
    letter: {
      en: 'You waited at the gate every evening as if I had been gone for years. I still look there first when I come home. Run as far as you like now — I will find you on this hill.',
      ko: '너는 저녁마다 수년은 떠나 있었던 사람처럼 문 앞에서 기다렸지. 아직도 집에 돌아오면 제일 먼저 그 자리를 봐. 이제는 마음껏 멀리 뛰어도 좋아 — 이 언덕에서 내가 너를 찾을게.'
    },
    pos: [2.6, -1.5], energy: 0.9, seed: 3, guardian: 'mom'
  },
  {
    id: 'mochi', name: 'Mochi', nameKo: '모찌', breed: 'maltese', styleIndex: 0,
    hall: 'hall1',
    fur: '#FBF6EC', shade: '#EADFCD',
    date: '2023-11-02',
    nick: { en: 'a small cloud that followed me everywhere', ko: '어디든 따라오던 작은 구름' },
    letter: {
      en: 'You fit in my arms and still filled the whole house. The sofa is too big now. Take the warmest patch of grass up there, and keep it for me.',
      ko: '내 두 팔에 겨우 들어왔는데, 그래도 집을 가득 채웠어. 이제 소파가 너무 넓어. 그곳에서 가장 따뜻한 풀밭을 차지하고, 나를 위해 남겨둬.'
    },
    pos: [-3.4, -4.2], energy: 0.7, seed: 11, guardian: 'sister'
  },
  {
    id: 'coco', name: 'Coco', nameKo: '코코', breed: 'poodle', styleIndex: 1,
    hall: 'hall1',
    fur: '#EBB183', shade: '#D4915F',
    date: '2025-01-19',
    nick: { en: 'tiny paws, enormous opinions', ko: '작은 발, 거대한 고집' },
    letter: {
      en: 'You barked at the postman, the vacuum, and one particular leaf. Nothing frightened you for long. I hope the hill has a thousand interesting leaves.',
      ko: '너는 우편배달부와 청소기, 그리고 유난히 눈에 밟히던 낙엽 하나에게도 짖었지. 어떤 것도 오래 널 두렵게 하지 못했어. 그 언덕에는 신기한 낙엽이 천 개쯤 있으면 좋겠다.'
    },
    pos: [5.6, -6.4], energy: 1.0, seed: 5, guardian: 'dad'
  },
  {
    id: 'sunny', name: 'Sunny', nameKo: '써니', breed: 'retriever', styleIndex: 3,
    hall: 'hall2',
    fur: '#E8C07A', shade: '#CFA158',
    date: '2022-08-30',
    nick: { en: 'the friend who never let anyone sit alone', ko: '누구도 혼자 앉아 있게 두지 않던 친구' },
    letter: {
      en: 'You brought me a ball every single morning, even when your legs were tired. The other dogs here already know you — I can hear the running. Thank you for waiting at the edge of every day.',
      ko: '다리가 지쳐도 아침마다 공을 하나씩 물어왔지. 이곳 아이들도 벌써 너를 아는 것 같아 — 뛰어다니는 소리가 들려. 매일의 끝에서 기다려줘서 고마웠어.'
    },
    pos: [-1.2, -9.4], energy: 1.0, seed: 7, guardian: 'family'
  },
  {
    id: 'luna', name: 'Luna', nameKo: '루나', breed: 'terrier', styleIndex: 6,
    hall: 'hall2',
    fur: '#C3C6CE', shade: '#A3A7B2',
    date: '2024-09-08',
    nick: { en: 'a quiet shadow with the softest ears', ko: '가장 부드러운 귀를 가진 조용한 그림자' },
    letter: {
      en: 'You never asked for much — a hand on your back, the same corner of the room. When the light gets low here, I like to think you are the shadow that stays.',
      ko: '너는 많은 것을 바라지 않았어. 등에 얹은 손 하나, 방의 늘 같은 모퉁이 하나. 이곳 빛이 낮아질 때면, 남아 있는 그림자가 너인 것 같아.'
    },
    pos: [6.4, -11.2], energy: 0.5, seed: 13, guardian: 'mom'
  },
  {
    id: 'tofu', name: 'Tofu', nameKo: '두부', breed: 'beagle', styleIndex: 5,
    hall: 'hall2',
    fur: '#F2D9B8', shade: '#C98A5A',
    date: '2025-04-21',
    nick: { en: 'a nose that knew every story in the neighbourhood', ko: '동네의 모든 이야기를 아는 코' },
    letter: {
      en: 'Your nose wrote the map of our whole neighbourhood. Every walk was a new chapter. Follow the best smells up there, and come back to me in my dreams with grass on your paws.',
      ko: '네 코는 우리 동네 지도를 통째로 썼어. 산책은 매번 새로운 장이었지. 그곳에서는 제일 좋은 냄새를 따라가고, 꿈속에서는 발에 풀을 묻히고 나에게 돌아와줘.'
    },
    pos: [-6.2, -6.8], energy: 0.8, seed: 17, guardian: 'brother'
  },
  {
    id: 'nabi', name: 'Nabi', nameKo: '나비', species: 'cat', breed: 'koshort', styleIndex: 8,
    hall: 'hall3',
    fur: '#C3C6CE', shade: '#9FA3AE',
    date: '2023-06-04',
    photo: 'assets/pet-nabi.jpg',
    nick: { en: 'the one who claimed the sunny windowsill first', ko: '해가 들어오는 창가를 제일 먼저 차지하던 아이' },
    letter: {
      en: 'You never came when I called, and then you were always exactly where I was. The windowsill is cold now. Find the warmest stone in the garden and curl up there — I will look for you in every patch of sun.',
      ko: '부른다고 오지는 않았지만, 늘 내가 있는 곳에 정확히 와 앉아 있었지. 이제 창가가 차가워. 정원에서 가장 따뜻한 돌을 찾아 몸을 말고 있어 — 나는 모든 햇살 속에서 너를 찾을 거야.'
    },
    pos: [-32, 14], energy: 0.62, seed: 23, guardian: 'sister'
  },
  {
    id: 'momo', name: 'Momo', nameKo: '모모', species: 'cat', breed: 'persian', styleIndex: 9,
    hall: 'hall3',
    fur: '#FBF6EC', shade: '#EADFCD',
    date: '2024-12-11',
    photo: 'assets/pet-momo.jpg',
    nick: { en: 'a small cloud who arrived without a sound', ko: '발소리 없이 곁에 와 앉던 작은 구름' },
    letter: {
      en: 'You sat on every book I tried to read and every letter I tried to write. I still leave a corner of the blanket open. Sleep in the long grass, Momo — the garden keeps a warm spot for you.',
      ko: '내가 읽으려던 책 위에, 쓰려던 편지 위에 늘 앉아 있었지. 아직도 담요 한 귀퉁이는 비워 두고 있어. 긴 풀밭에서 잠들어, 모모 — 정원이 너를 위해 따뜻한 자리를 남겨두고 있어.'
    },
    pos: [-36.4, 20.4], energy: 0.55, seed: 29, guardian: 'mom'
  },
  {
    id: 'bomi', name: 'Bomi', nameKo: '보미', species: 'rabbit', breed: 'lop', styleIndex: 10,
    hall: 'hall3',
    fur: '#F2D9B8', shade: '#E0BE93',
    date: '2025-02-17',
    photo: 'assets/pet-bomi.jpg',
    nick: { en: 'who loved a warm lap more than any carrot', ko: '당근보다 무릎을 더 좋아하던 아이' },
    letter: {
      en: 'You thumped your foot when I was late, then forgave me in one hop. The clover here is taller than you were. Eat slowly, and make a little room on the grass for me when I come.',
      ko: '내가 늦으면 발을 쿵쿵 굴렀다가, 한 번 뛰어오면 금방 용서해 주었지. 이곳 클로버는 너보다 키가 커. 천천히 먹고, 내가 갈 때 풀밭에 조금만 자리를 비워줘.'
    },
    pos: [32, 15], energy: 0.7, seed: 31, guardian: 'dad'
  },
  {
    id: 'dalkom', name: 'Dalkom', nameKo: '달콤', species: 'hamster', breed: 'golden', styleIndex: 11,
    hall: 'hall4',
    fur: '#E8C07A', shade: '#CFA158',
    date: '2025-05-02',
    photo: 'assets/pet-dalkom.jpg',
    nick: { en: 'a whole world carried in two cheeks', ko: '두 뺨에 세상을 다 담아두던 아이' },
    letter: {
      en: 'Your night-time wheel was louder than the rain, and I never once minded. There are seeds in every corner of this wood. Keep a few in your cheeks — one day I will ask you for them.',
      ko: '밤마다 돌던 쳇바퀴 소리가 비 오는 날보다 컸는데, 한 번도 싫지 않았어. 이 숲의 모든 모퉁이에 씨앗이 있어. 뺨에 조금씩 담아둬 — 언젠가 내가 달라고 할 거야.'
    },
    pos: [36.6, 20.2], energy: 0.9, seed: 37, guardian: 'brother'
  },
  {
    id: 'nuri', name: 'Nuri', nameKo: '누리', species: 'bird', breed: 'budgie', styleIndex: 12,
    hall: 'hall4',
    fur: '#C3C6CE', shade: '#A3A7B2',
    date: '2024-07-19',
    photo: 'assets/pet-nuri.jpg',
    nick: { en: 'a small voice that opened every morning', ko: '아침을 노래로 열어주던 작은 목소리' },
    letter: {
      en: 'You woke the house before the sun did, and I still listen for you at the window. Fly the whole wood if you like — and leave one song on the branch outside my window.',
      ko: '해보다 먼저 집을 깨워주던 목소리, 아직도 창가에서 네 소리를 기다려. 숲을 마음껏 날아도 좋아 — 대신 내 창가의 나뭇가지에 노래 하나만 남겨줘.'
    },
    pos: [33, 22], energy: 0.95, seed: 41, guardian: 'family'
  }
];

/* ============================================================
   v4 — one remembered habit and one birthday for every sample
   companion. Still fiction: no real person, pet or date.
   ============================================================ */
RH.SAMPLE_HABITS = {
  bori: {
    ko: '현관 벨이 울리기 전에 이미 문 앞에 앉아 있던 아이',
    en: 'the one already sitting at the door before the bell had finished ringing'
  },
  mochi: {
    ko: '내 발소리만 들려도 소파에서 굴러 내려오던 아이',
    en: 'who rolled off the sofa at the sound of my footsteps'
  },
  coco: {
    ko: '산책 가자는 말에 목줄을 물고 현관에서 빙글빙글 돌던 아이',
    en: 'who spun in circles at the door, leash already in their mouth'
  },
  sunny: {
    ko: '공을 물어다 주고도 내가 던질 때까지 참고 기다리던 아이',
    en: 'who brought the ball back and waited, patient, for the next throw'
  },
  luna: {
    ko: '내가 앉아 있는 방의 문가에 조용히 엎드려 있던 아이',
    en: 'who lay quietly in the doorway of whichever room I was in'
  },
  tofu: {
    ko: '간식 봉지 바스락 소리에 제일 먼저 달려오던 아이',
    en: 'who ran over first at the rustle of a treat bag'
  },
  nabi: {
    ko: '부르면 안 오다가, 내가 앉으면 무릎에 올라오던 아이',
    en: 'who ignored me when called, then climbed onto my lap the moment I sat down'
  },
  momo: {
    ko: '내가 읽는 책 위에 정확히 앉아 페이지를 못 넘기게 하던 아이',
    en: 'who sat exactly on the book I was reading, so no page could turn'
  },
  bomi: {
    ko: '무릎에 올라와 코를 씰룩이며 잠들던 아이',
    en: 'who fell asleep on my lap, nose twitching'
  },
  dalkom: {
    ko: '밤마다 쳇바퀴를 돌다가 새벽에 뺨을 부풀리고 자던 아이',
    en: 'who ran the wheel all night, then slept at dawn with full cheeks'
  },
  nuri: {
    ko: '내가 문을 열면 제일 먼저 아침 인사를 노래하던 아이',
    en: 'who sang the morning hello before anything else when I opened the door'
  }
};

/* birthdays, kept before the day they crossed the bridge */
RH.SAMPLE_BIRTHS = {
  bori: '2013-05-02',
  mochi: '2015-08-17',
  coco: '2017-12-02',
  sunny: '2011-12-14',
  luna: '2016-06-21',
  tofu: '2019-02-11',
  nabi: '2018-09-27',
  momo: '2019-05-30',
  bomi: '2021-10-08',
  dalkom: '2023-01-15',
  nuri: '2020-03-03'
};

RH.SAMPLE_DOGS.forEach(d => {
  if (RH.SAMPLE_HABITS[d.id] && !d.habit) d.habit = RH.SAMPLE_HABITS[d.id];
  if (RH.SAMPLE_BIRTHS[d.id] && !d.birth) d.birth = RH.SAMPLE_BIRTHS[d.id];
  if (RH.SAMPLE_TRAITS[d.id] && !d.traits) d.traits = RH.SAMPLE_TRAITS[d.id].slice();
});

/* gentle fictional guestbook entries, no personal data */
RH.SEED_NOTES = {
  bori:   [{ en: 'Those eyes could soften any day.', ko: '그 눈을 보면 어떤 날도 부드러워졌어요.' },
           { en: 'Left a flower. Run free, Bori.', ko: '꽃 한 송이 두고 갑니다. 마음껏 뛰어요, 보리.' }],
  mochi:  [{ en: 'A cloud that learned to love.', ko: '사랑을 배운 구름 같았던 아이.' },
           { en: 'The sofa will wait for you.', ko: '소파는 계속 기다릴 거예요.' }],
  coco:   [{ en: 'Still laughing at the leaf story.', ko: '낙엽 이야기는 아직도 웃음이 나요.' }],
  sunny:  [{ en: 'The friendliest hello I ever got.', ko: '내가 받아본 가장 다정한 인사였어요.' },
           { en: 'Thank you for including everyone.', ko: '모두를 챙겨줘서 고마웠어, 써니.' }],
  luna:   [{ en: 'Soft ears, softer heart.', ko: '부드러운 귀보다 더 부드러운 마음.' }],
  tofu:   [{ en: 'Every walk with you was an adventure.', ko: '너와의 산책은 매번 모험이었어.' }],
  nabi:   [{ en: 'The windowsill misses you too.', ko: '창가도 너를 그리워해요.' },
           { en: 'Still the prettiest stretch in the sun.', ko: '햇살 속에서 제일 예뻤어요.' }],
  momo:   [{ en: 'A cloud that smelled of warm cotton.', ko: '따뜻한 솜 냄새가 나던 구름.' }],
  bomi:   [{ en: 'The gentlest thump of a foot.', ko: '세상에서 제일 부드러운 발굽 소리.' }],
  dalkom: [{ en: 'The wheel still turns in my head.', ko: '아직도 머릿속에서 쳇바퀴가 돌아요.' }],
  nuri:   [{ en: 'One more song, whenever you like.', ko: '언제든 노래 한 곡 더 들려줘요.' }]
};

RH.SEED_NAMES = ['Hana', 'Joon', 'Mira', 'Ella', 'Sora', 'June', 'Yuna', 'Dami'];

/* ------------------------------------------------------------------
   v8 — 마음 우체통: warm one-line presets, and the fictional letters
   that already sit in the sample companions' mailboxes.
   Every line here is written for this app; no real person is quoted.
   ------------------------------------------------------------------ */
RH.MAILBOX_PRESETS = [
  { key: 'p1', ko: '그 마음이 느껴져요. 여기서도 함께 기억하고 있어요.',
    en: 'I can feel how much you love them. We are remembering together here.' },
  { key: 'p2', ko: '오늘은 조금 덜 아팠으면 좋겠어요. 천천히 걸어도 괜찮아요.',
    en: 'I hope today hurts a little less. It is all right to go slowly.' },
  { key: 'p3', ko: '아이는 아마 지금도 당신 곁에서 졸고 있을 거예요.',
    en: 'They are probably dozing beside you right now, still.' },
  { key: 'p4', ko: '그리운 만큼 많이 사랑한 거겠죠. 저도 그렇게 믿고 있어요.',
    en: 'Missing them this much means loving them this much. I believe that too.' },
  { key: 'p5', ko: '이름 모르는 제가 오늘 이 자리에 꽃 한 송이 두고 갑니다.',
    en: 'Someone who does not know your name is leaving one flower here today.' },
  { key: 'p6', ko: '잘 지내고 있냐고 물어봐도 될까요. 저도 잘 지내는 중이에요.',
    en: 'May I ask how you are holding up? I am finding my way too.' }
];

/* fictional letters already in the mailbox (demo companions only) */
RH.SEED_MAILBOX = {
  bori: [
    { ko: '문 앞에서 기다리던 아이 이야기를 읽고 한참 앉아 있었어요. 그 마음이 참 따뜻하게 느껴졌어요.',
      en: 'I read about the one who waited at the gate, and sat still for a long while. It felt so warm.', t: -30 },
    { ko: '이름은 모르지만, 오늘 저도 우리 아이 생각이 나서 들렀어요. 서로 잘 지내요.',
      en: 'I do not know your name, but I stopped by today because I was missing mine. Let us both be all right.', t: -9 }
  ],
  mochi: [
    { ko: '작은 구름 같다는 말이 너무 예뻐서 오래 기억할 것 같아요.',
      en: 'Calling them a small cloud was so lovely that I will remember it for a long time.', t: -22 }
  ],
  nabi: [
    { ko: '창가 자리를 아직 그대로 두셨다는 말에 마음이 뭉클했어요. 그 자리처럼 따뜻한 하루 보내세요.',
      en: 'Reading that the windowsill is still theirs made my heart ache. I hope today is as warm as that spot.', t: -14 },
    { ko: '부르면 안 오던 날도 사랑이었을 거예요. 저도 그런 날을 기억하며 살아요.',
      en: 'The days they did not come when called were love too. I live remembering days like that.', t: -4 }
  ],
  luna: [
    { ko: '조용한 곳에서 잘 쉬고 있을 거예요. 오늘은 당신이 편히 쉬었으면 좋겠어요.',
      en: 'They are resting somewhere quiet. I hope today is a day you get to rest too.', t: -12 }
  ],
  sunny: [
    { ko: '누구도 혼자 앉아 있게 두지 않던 아이 이야기에 마음이 놓였어요. 이 언덕에서도 그럴 거예요.',
      en: 'The friend who never let anyone sit alone — that story eased my heart. They are doing that here too.', t: -18 }
  ]
};

/* fictional family wall posts (no real people, no personal data) */
RH.SEED_WALL = {
  bori: [
    { who: '엄마', text: '보리야, 창가 자리는 아직 네 자리로 두었어. 오늘은 햇살이 좋다.', t: -26 },
    { who: '엄마', text: '아침에 문 앞을 한 번 쳐다보고 나왔지. 습관이 참 무섭다.', t: -20 },
    { who: '오빠', text: '우리 보리 잘 있고? 다음에 꽃 들고 갈게.', t: -6 }
  ],
  mochi: [
    { who: '언니', text: '모찌야 소파에 네 자리 남겨뒀어. 오늘은 같이 앉아 있을게.', t: -30 },
    { who: '언니', text: '네가 좋아하던 담요 세탁했다. 냄새가 없어져서 조금 서운하다.', t: -9 }
  ],
  luna: [
    { who: '엄마', text: '루나야, 조용한 데서 잘 쉬고 있니. 엄마는 잘 지내.', t: -18 }
  ],
  nabi: [
    { who: '언니', text: '나비야 정원에 새 방석 놨어. 햇살 제일 잘 드는 자리야.', t: -14 },
    { who: '언니', text: '부르면 안 오던 너가 오늘따라 보고 싶다.', t: -3 }
  ],
  bomi: [
    { who: '아빠', text: '보미야 클로버 많이 컸다. 너 좋아하는 자리야.', t: -11 }
  ]
};

/* fictional words left in the guardian rest corner */
RH.SEED_REST = [
  { who: '하나', text: '오늘 아침에도 문 앞을 봤어요. 습관은 참 천천히 없어지네요.', t: -34, candles: 12,
    replies: [{ who: '미라', text: '저도요. 그 마음이 사랑이라서 그런 것 같아요.', t: -33 }] },
  { who: '준', text: '아이를 보내고 처음으로 웃었던 날이었어요. 그래도 되는 걸까요.', t: -22, candles: 18,
    replies: [{ who: '엘라', text: '그 웃음이 아이가 남겨준 선물이에요. 마음껏 웃으세요.', t: -21 }] },
  { who: '소라', text: '아직 이름을 부르면 대답이 돌아올 것 같아요.', t: -12, candles: 9, replies: [] },
  { who: '다미', text: '산책길에서 다른 강아지를 만나면 자꾸 우리 아이 생각이 나요. 그것도 괜찮은 거죠?', t: -5, candles: 6,
    replies: [{ who: '유나', text: '괜찮아요. 그렇게 오래 기억해 주는 사람이 있다는 게 참 따뜻한 일이에요.', t: -4 }] }
];

/* the pawprint counter starts with the friends who already walked here */
RH.SEED_PAWS = {
  base: 214,
  names: ['하나', '준', '미라', '엘라', '소라', '준이', '유나', '다미', '은재', '다올', '하람', '시온']
};

/* sample album entries — the companion's own portrait, kept with a line */
RH.SEED_ALBUM = {
  bori: [
    { src: 'assets/dog-bori.jpg', date: '2023-04-02', memo: '처음 집에 온 날. 신발을 하나 물고 잠들었지.' },
    { src: 'assets/intro-sunset.jpg', date: '2024-03-12', memo: '마지막 산책. 노을이 유난히 길었다.' }
  ],
  nabi: [
    { src: 'assets/pet-nabi.jpg', date: '2022-09-18', memo: '창가에서 처음 만난 오후.' }
  ]
};

/* ============================================================
   v3 — the Steady Pass, and the quiet adoption corner
   ============================================================ */

/* plan copy keeps every number in one place, so the 3D screens never
   have to carry a price of their own */
RH.PASS_PLANS = {
  monthly: { months: 1, ko: '월 2,900원', en: '$5.99 / month', key: 'pass.monthlyPrice' },
  annual:  { months: 12, ko: '연 25,000원', en: '$49 / year', key: 'pass.annualPrice' }
};

/* ------------------------------------------------------------
   Region-locked prices.

   The price a visitor reads is fixed by where they connect from, never by
   the language they read the site in: a Korean connection sees the KRW
   price in both KO and EN, an overseas connection sees the USD price in
   both. Switching KO / EN therefore never turns the menu into a price
   comparison between the two markets.
   ------------------------------------------------------------ */
RH.PRICING = {
  monthly: {
    kr:   { ko: '월 2,900원', en: '₩2,900 / month' },
    intl: { ko: '월 $5.99',   en: '$5.99 / month' }
  },
  annual: {
    kr:   { ko: '연 25,000원', en: '₩25,000 / year' },
    intl: { ko: '연 $49',      en: '$49 / year' }
  },
  custom: {
    kr:   { ko: '29,000원 · 1회', en: '₩29,000 · one-time' },
    intl: { ko: '$49 · 1회',      en: '$49 · one-time' }
  }
};

/* decided once per page load: Seoul timezone or an initial Korean browser
   language counts as Korea; anything else is the overseas price list */
RH.PRICE_REGION = null;
RH.pricingRegion = function () {
  if (RH.PRICE_REGION) return RH.PRICE_REGION;
  let tz = '';
  try { tz = String(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) {}
  const nav = String((typeof navigator !== 'undefined' && navigator.language) || '').toLowerCase();
  const korea = /seoul/i.test(tz) || nav.slice(0, 2) === 'ko';
  RH.PRICE_REGION = korea ? 'kr' : 'intl';
  return RH.PRICE_REGION;
};

/* kind: 'monthly' | 'annual' | 'custom', lang: 'ko' | 'en' */
RH.priceText = function (kind, lang) {
  const row = RH.PRICING[kind];
  if (!row) return '';
  const region = RH.pricingRegion();
  const bag = row[region] || row.intl;
  return bag[lang] || bag.en;
};

/* ------------------------------------------------------------
   The live overseas checkout.

   An overseas visitor pays on Polar's hosted checkout — Polar is the
   merchant of record, so no card number ever reaches this site. A
   Korean connection never receives these links: the KRW flow is still
   being prepared, and the sheet keeps the free preview there instead.

   When a Checkout Link is replaced in the Polar dashboard
   (Catalog → Checkout Links), paste the new URL here and nothing else
   needs to change.
   ------------------------------------------------------------ */
RH.CHECKOUT = {
  monthly: 'https://buy.polar.sh/polar_cl_muiCjeUhr5G8Mq7XfzDgRcpFz7w2FDLpMP7gS1ZFcU9',
  annual:  'https://buy.polar.sh/polar_cl_4b04K5KK6pzdAk9GPwDXmBrzIYJ4MRghxwbrd07TGPQ',
  custom:  'https://buy.polar.sh/polar_cl_4b1fNOJ2GCwFJNezF6zOTw5af8atc2kYrHsdC3q6M3G'
};

/* kind: 'monthly' | 'annual' | 'custom'. Empty string = no link for this
   visitor, which is every Korean connection. */
/* ------------------------------------------------------------
   실제로 보낸 사료 기록 (2026-12-05)

   여기에는 정말 보낸 것만 적습니다. 보낸 적이 없으면 비어 있는 것이
   맞아요 — 화면은 "아직 보낸 기록이 없어요. 발자국이 모이는 중이에요."
   라고 말합니다. 예상치나 '적립 예정'은 어디에도 쓰지 않습니다.

   보낸 뒤에 한 줄 추가하면 됩니다:
     { date: '2026-12-20', shelter: '느티나무 보호소', kg: 10 }
   ------------------------------------------------------------ */
RH.FOOD_DELIVERIES = [];

RH.checkoutUrl = function (kind) {
  if (RH.pricingRegion() !== 'intl') return '';
  return RH.CHECKOUT[kind] || '';
};

/* ------------------------------------------------------------
   License keys — a buyer who already pays for Pawlit Plus can open
   the pass on another browser by entering the key Polar emails with
   the receipt. Only the overseas market has a paid product, so the
   box never appears on a Korean connection.

   One "Pawlit Plus access" benefit is granted by both subscription
   products (monthly and yearly), and Polar's public customer-portal
   endpoints check the key without any server of ours in between.
   ------------------------------------------------------------ */
RH.LICENSE = {
  organizationId: '3703f1e6-a7ff-4b73-b2a1-d24f030803bf',
  benefitId: 'e9b699b0-08e2-4410-bc03-625a49cedb7e',
  api: {
    validate: 'https://api.polar.sh/v1/customer-portal/license-keys/validate',
    activate: 'https://api.polar.sh/v1/customer-portal/license-keys/activate'
  }
};

/* true only where a paid product exists and the benefit is wired up */
RH.licenseAvailable = function () {
  return RH.pricingRegion() === 'intl' && !!(RH.LICENSE && RH.LICENSE.benefitId);
};

/* fictional shelter notices — clearly labelled as examples in the UI.
   No real shelter, phone number or address is used anywhere. */
RH.SHELTER_PETS = [
  {
    id: 'mong', name: { ko: '몽이', en: 'Mong' }, emoji: '🐶', species: 'dog', age: 3, size: { ko: '중형', en: 'medium' },
    shelter: { ko: '햇살 보호소', en: 'Sunlight Shelter' }, region: { ko: '경기 남부', en: 'southern Gyeonggi' },
    note: {
      ko: '사람 손이 아직 조금 무서워요. 간식 앞에서는 용감해지고, 그다음엔 손등을 한 번 핥아요.',
      en: 'Hands still frighten them a little. Around a treat they get brave, and then lick the back of your hand once.'
    },
    traits: { ko: ['천천히 다가가는 아이', '간식 앞에서 용감'], en: ['takes it slowly', 'brave near a treat'] }
  },
  {
    id: 'cheese', name: { ko: '치즈', en: 'Cheese' }, emoji: '🐱', species: 'cat', age: 2, size: { ko: '소형', en: 'small' },
    shelter: { ko: '고요한 집 보호소', en: 'Quiet House Shelter' }, region: { ko: '충남', en: 'Chungnam' },
    note: {
      ko: '낯가림이 있어요. 하루만 기다려 주면 제일 높은 자리에서 내려와 무릎을 찾아옵니다.',
      en: 'Shy with strangers. Wait one day, and they come down from the highest shelf to find a lap.'
    },
    traits: { ko: ['조용한 방을 좋아함', '하루면 마음을 엶'], en: ['loves a quiet room', 'opens up in a day'] }
  },
  {
    id: 'boram', name: { ko: '보람', en: 'Boram' }, emoji: '🐕', species: 'dog', age: 5, size: { ko: '대형', en: 'large' },
    shelter: { ko: '푸른마을 보호소', en: 'Green Village Shelter' }, region: { ko: '강원', en: 'Gangwon' },
    note: {
      ko: '산책을 사랑해요. 돌아오는 길을 제일 좋아하고, 문 앞에서 한 번 돌아봅니다.',
      en: 'Loves a walk. The way home is their favourite part, and they look back once at the gate.'
    },
    traits: { ko: ['산책을 좋아함', '사람을 잘 따름'], en: ['loves walks', 'follows people closely'] }
  },
  {
    id: 'dubu', name: { ko: '두부', en: 'Tofu' }, emoji: '🐈', species: 'cat', age: 4, size: { ko: '중형', en: 'medium' },
    shelter: { ko: '느티나무 보호소', en: 'Zelkova Shelter' }, region: { ko: '전북', en: 'Jeonbuk' },
    note: {
      ko: '햇살이 드는 창가를 하루 종일 지켜요. 옆자리에 조용히 앉아 주는 사람을 좋아합니다.',
      en: 'Keeps a sunny windowsill all day, and likes a person who sits quietly beside them.'
    },
    traits: { ko: ['햇살을 좋아함', '조용한 사람과 잘 맞음'], en: ['loves the sun', 'good with quiet people'] }
  }
];

