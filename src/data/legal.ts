import { OPERATOR } from './operator';

// These texts describe what the app does. When the app starts storing something new, or a service in
// "Who receives your data" changes, change them too. A lawyer should review them before launch.
type Section = { heading: string; body: string[]; list?: string[] };
export type LegalDocument = { title: string; intro: string; sections: Section[] };
export type LegalPage = 'terms' | 'privacy' | 'cookies' | 'refunds';

export const LEGAL_UPDATED = '2026-12-25';

const en = {
  name: OPERATOR.legalName || '[operator name to be added]',
  address: OPERATOR.address || '[postal address to be added]',
  email: OPERATOR.email || '[contact email to be added]',
  law: OPERATOR.governingLaw.en || '[country to be added]',
};
const sq = {
  name: OPERATOR.legalName || '[emri i operatorit do të shtohet]',
  address: OPERATOR.address || '[adresa postare do të shtohet]',
  email: OPERATOR.email || '[email-i i kontaktit do të shtohet]',
  law: OPERATOR.governingLaw.sq || '[shteti do të shtohet]',
};

export const LEGAL: Record<'en' | 'sq', Record<LegalPage, LegalDocument>> = {
  en: {
    terms: {
      title: 'Terms of Service',
      intro: 'These terms are the agreement between you and the operator of ShqipOps. By creating an account you accept them.',
      sections: [
        { heading: 'Who runs ShqipOps', body: [`ShqipOps is run by ${en.name}, ${en.address}. You can reach us at ${en.email}.`] },
        { heading: 'Who can use it', body: ['You must be at least 18 years old. The AI features use Google Gemini, which Google does not allow for services aimed at younger people.', 'Give a real email address, keep your password to yourself, and use one account per person.'] },
        { heading: 'What you get', body: ['ShqipOps offers DevOps lessons, a simulated terminal, an AI tutor and project reviews by an instructor. Lessons are free.', 'The terminal is a simulation written by AI. It does not run real commands, and its output can differ from a real system.', 'A module counts as completed when an instructor approves your project. The certificate confirms that you completed the ShqipOps modules. It is not a state-recognised or accredited qualification.'] },
        { heading: 'AI answers', body: ['The AI tutor, quizzes, roadmap and AI reviews can be wrong. Check them before you rely on them, especially before you run a command on a real system. Decisions about your projects are made by an instructor, not by AI.', 'AI use is limited per day, and the limits can change.'] },
        { heading: 'Your work', body: ['Your projects and explanations stay yours. You allow us to store them, show them to instructors, and process them with the AI features so that we can review them.'] },
        { heading: 'What is not allowed', body: ['Do not:'], list: ['enter passwords, keys or other people’s personal data', 'attack or overload the service, or try to get around its limits', 'use other people’s accounts, or hand in work that is not yours', 'use the service for anything illegal'] },
        { heading: 'Supporting ShqipOps', body: ['You can make a one-time contribution of 19 US dollars. It adds a PRO badge to your account and unlocks no lessons, because they are free for everyone. The Refund Policy explains how to get it back.'] },
        { heading: 'Ending the agreement', body: ['You can delete your account at any time on the Account page. We can suspend or close an account that breaks these terms. Unless the case is serious, we will write to you first.'] },
        { heading: 'Availability and liability', body: ['We work to keep ShqipOps running, but we do not promise that it is always available or free of errors, and we can change or end features.', 'We are liable without limit where the law requires it, for example for intent, gross negligence, or injury to life or health. Otherwise we are not liable for indirect damage or lost profit, as far as the law allows. Your rights as a consumer stay as they are.'] },
        { heading: 'Changes and applicable law', body: ['If we change these terms in a way that affects you, we will tell you in the app or by email before the change applies.', `The law of ${en.law} applies. If you are a consumer, you also keep the protection of the mandatory law of the country where you live.`] },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      intro: 'This page explains which personal data ShqipOps stores, why, who receives it, and what you can do about it.',
      sections: [
        { heading: 'Who is responsible', body: [`${en.name}, ${en.address}, is responsible for your data. Write to ${en.email} with any question or request.`] },
        { heading: 'What we store', body: ['We store:'], list: ['your name, your email address and a protected (hashed) form of your password', 'your progress, your daily streak and the last day you used the app', 'the projects you hand in: repository link, explanation, terminal output and the instructor’s feedback', 'your conversations with the AI tutor, and how many AI requests you made each day', 'for a contribution: amount, status and payment number. Card details go to Stripe only, and we never see them', 'your IP address, for up to 15 minutes in memory, to stop password guessing. Our hosting provider also keeps technical logs'] },
        { heading: 'Why we use it', body: ['We use this data to provide the service you signed up for (our contract with you), to keep it secure (our legitimate interest), and to keep payment records (our legal duty). We do not sell data, show advertising, or use analytics or tracking.'] },
        { heading: 'AI features', body: ['When you use the AI tutor, terminal, quiz, roadmap or AI review, the text you enter and the related lesson, terminal output or project are sent to Google (Gemini API) to produce the answer. An instructor may also use AI to draft feedback on your project. Do not enter passwords, keys or anything private.', 'We use the paid Gemini service. Under its terms, Google does not use this content to improve its products.'] },
        { heading: 'Who receives your data', body: ['These companies process data for us:'], list: ['Render: hosting of the app and database, in Frankfurt, Germany', 'Cloudflare: storage of the backups', 'Google: AI answers', 'Stripe: payments', 'our email provider: password reset messages'] },
        { heading: 'Data outside your country', body: ['Some of these companies are based in the United States. Where the law requires it, the transfer is covered by an adequacy decision or by standard contractual clauses.'] },
        { heading: 'Who sees your name', body: ['Instructors see your name, email address and projects. Other signed-in learners can see your name and number of completed modules on the leaderboard once you have completed a module and are among the top five.'] },
        { heading: 'How long we keep it', body: ['We keep your data until you delete your account. Deleting removes your account, progress, projects and conversations at once. Backups still contain them for up to 30 days, after which they are overwritten.', 'Records of a contribution stay for as long as accounting law requires. They contain your former account number, but not your name or email.'] },
        { heading: 'Your rights', body: ['On the Account page you can download your data and delete your account yourself. You can also ask us to correct or restrict your data, or object to its use.', 'You can complain to a data protection authority: in Kosovo the Information and Privacy Agency, in the EU the authority of the country where you live.'] },
      ],
    },
    cookies: {
      title: 'Cookie Policy',
      intro: 'ShqipOps stores only what it needs to work. There are no advertising, analytics or tracking cookies, so there is no cookie banner.',
      sections: [
        { heading: 'What is stored in your browser', body: ['These entries are strictly necessary:'], list: ['token (cookie, 7 days): keeps you signed in', 'shqipops_token (local storage, until you log out): keeps you signed in', 'app_lang (local storage, until you clear it): remembers your language'] },
        { heading: 'Other sites', body: ['ShqipOps pages load nothing from other companies. If you choose to contribute, you continue on Stripe’s own page, where Stripe’s cookie policy applies.'] },
        { heading: 'Removing them', body: ['Logging out removes the sign-in entries. You can delete the rest in your browser settings at any time.'] },
      ],
    },
    refunds: {
      title: 'Refund Policy',
      intro: 'This policy covers the one-time contribution of 19 US dollars.',
      sections: [
        { heading: '14 days, no reason needed', body: [`You can ask for a full refund within 14 days of paying. Write to ${en.email} from the email address of your account.`] },
        { heading: 'How it works', body: ['We refund the full amount to the card you paid with, normally within 14 days of your message. The PRO badge is then removed. Your lessons, progress and projects are not affected.'] },
        { heading: 'After 14 days', body: ['After that we do not normally refund contributions, but write to us if something went wrong, such as a double payment. Your rights under consumer law stay as they are.'] },
      ],
    },
  },
  sq: {
    terms: {
      title: 'Kushtet e Shërbimit',
      intro: 'Këto kushte janë marrëveshja mes jush dhe operatorit të ShqipOps. Duke krijuar një llogari, ju i pranoni ato.',
      sections: [
        { heading: 'Kush e operon ShqipOps', body: [`ShqipOps operohet nga ${sq.name}, ${sq.address}. Mund të na kontaktoni në ${sq.email}.`] },
        { heading: 'Kush mund ta përdorë', body: ['Duhet të jeni së paku 18 vjeç. Veçoritë AI përdorin Google Gemini, të cilin Google nuk e lejon për shërbime që u drejtohen personave më të rinj.', 'Jepni një adresë të vërtetë email-i, mos ia tregoni askujt fjalëkalimin dhe përdorni një llogari për person.'] },
        { heading: 'Çfarë ofrohet', body: ['ShqipOps ofron mësime DevOps, një terminal të simuluar, një tutor AI dhe vlerësim të projekteve nga një instruktor. Mësimet janë falas.', 'Terminali është një simulim i shkruar nga AI. Ai nuk ekzekuton komanda të vërteta dhe rezultati i tij mund të ndryshojë nga një sistem real.', 'Një modul quhet i përfunduar kur instruktori miraton projektin tuaj. Certifikata vërteton se keni përfunduar modulet e ShqipOps. Ajo nuk është kualifikim i njohur nga shteti apo i akredituar.'] },
        { heading: 'Përgjigjet e AI', body: ['Tutori AI, kuizet, plani i karrierës dhe vlerësimet me AI mund të gabojnë. Kontrollojini para se të mbështeteni në to, sidomos para se të ekzekutoni një komandë në një sistem real. Vendimet për projektet tuaja i merr një instruktor, jo AI.', 'Përdorimi i AI është i kufizuar për çdo ditë dhe kufijtë mund të ndryshojnë.'] },
        { heading: 'Puna juaj', body: ['Projektet dhe shpjegimet tuaja mbeten tuajat. Ju na lejoni t’i ruajmë, t’ua tregojmë instruktorëve dhe t’i përpunojmë me veçoritë AI që të mund t’i vlerësojmë.'] },
        { heading: 'Çfarë nuk lejohet', body: ['Nuk lejohet:'], list: ['të shkruani fjalëkalime, çelësa ose të dhëna personale të të tjerëve', 'ta sulmoni ose ta mbingarkoni shërbimin, ose të provoni t’i anashkaloni kufijtë e tij', 'të përdorni llogaritë e të tjerëve ose të dorëzoni punë që nuk është e juaja', 'ta përdorni shërbimin për diçka të paligjshme'] },
        { heading: 'Mbështetja e ShqipOps', body: ['Mund të jepni një kontribut të vetëm prej 19 dollarësh amerikanë. Ai i shton llogarisë suaj një shenjë PRO dhe nuk zhbllokon mësime, sepse ato janë falas për të gjithë. Politika e Rimbursimit shpjegon si ta merrni mbrapsht.'] },
        { heading: 'Përfundimi i marrëveshjes', body: ['Mund ta fshini llogarinë në çdo kohë te faqja Llogaria. Ne mund ta pezullojmë ose ta mbyllim një llogari që i shkel këto kushte. Nëse rasti nuk është i rëndë, do t’ju shkruajmë më parë.'] },
        { heading: 'Disponueshmëria dhe përgjegjësia', body: ['Ne punojmë që ShqipOps të funksionojë, por nuk premtojmë se është gjithmonë i disponueshëm ose pa gabime, dhe mund t’i ndryshojmë ose t’i ndërpresim veçoritë.', 'Ne përgjigjemi pa kufi aty ku e kërkon ligji, për shembull për dashje, pakujdesi të rëndë ose dëmtim të jetës a shëndetit. Përndryshe nuk përgjigjemi për dëme të tërthorta ose fitim të humbur, për aq sa e lejon ligji. Të drejtat tuaja si konsumator mbeten të paprekura.'] },
        { heading: 'Ndryshimet dhe ligji i zbatueshëm', body: ['Nëse i ndryshojmë këto kushte në një mënyrë që ju prek, do t’ju njoftojmë në aplikacion ose me email para se ndryshimi të hyjë në fuqi.', `Zbatohet ligji i: ${sq.law}. Nëse jeni konsumator, ruani edhe mbrojtjen e ligjit të detyrueshëm të vendit ku jetoni.`] },
      ],
    },
    privacy: {
      title: 'Politika e Privatësisë',
      intro: 'Kjo faqe shpjegon cilat të dhëna personale ruan ShqipOps, pse, kush i merr dhe çfarë mund të bëni ju.',
      sections: [
        { heading: 'Kush është përgjegjës', body: [`Për të dhënat tuaja përgjigjet ${sq.name}, ${sq.address}. Për çdo pyetje ose kërkesë shkruani në ${sq.email}.`] },
        { heading: 'Çfarë ruajmë', body: ['Ne ruajmë:'], list: ['emrin, adresën e email-it dhe një formë të mbrojtur (hash) të fjalëkalimit', 'progresin, vazhdimësinë ditore dhe ditën e fundit kur e keni përdorur aplikacionin', 'projektet që dorëzoni: lidhjen e repozitorit, shpjegimin, rezultatin e terminalit dhe komentet e instruktorit', 'bisedat me tutorin AI dhe numrin e kërkesave AI për çdo ditë', 'për një kontribut: shumën, statusin dhe numrin e pagesës. Të dhënat e kartës shkojnë vetëm te Stripe dhe ne nuk i shohim kurrë', 'adresën IP, deri në 15 minuta në memorie, për të ndaluar hamendësimin e fjalëkalimeve. Edhe ofruesi ynë i hostimit mban regjistra teknikë'] },
        { heading: 'Pse i përdorim', body: ['I përdorim këto të dhëna për të ofruar shërbimin për të cilin jeni regjistruar (kontrata me ju), për ta mbajtur të sigurt (interesi ynë legjitim) dhe për të ruajtur shënimet e pagesave (detyrimi ynë ligjor). Ne nuk shesim të dhëna, nuk shfaqim reklama dhe nuk përdorim analitikë ose gjurmim.'] },
        { heading: 'Veçoritë AI', body: ['Kur përdorni tutorin AI, terminalin, kuizin, planin e karrierës ose vlerësimin me AI, teksti që shkruani dhe mësimi, rezultati i terminalit ose projekti përkatës i dërgohen Google (Gemini API) për të krijuar përgjigjen. Edhe instruktori mund të përdorë AI për të hartuar komentet për projektin tuaj. Mos shkruani fjalëkalime, çelësa ose diçka private.', 'Ne përdorim shërbimin Gemini me pagesë. Sipas kushteve të tij, Google nuk e përdor këtë përmbajtje për të përmirësuar produktet e veta.'] },
        { heading: 'Kush i merr të dhënat tuaja', body: ['Këto kompani përpunojnë të dhëna për ne:'], list: ['Render: hostimi i aplikacionit dhe i bazës së të dhënave, në Frankfurt, Gjermani', 'Cloudflare: ruajtja e kopjeve rezervë', 'Google: përgjigjet e AI', 'Stripe: pagesat', 'ofruesi ynë i email-it: mesazhet për rivendosjen e fjalëkalimit'] },
        { heading: 'Të dhënat jashtë vendit tuaj', body: ['Disa nga këto kompani kanë selinë në Shtetet e Bashkuara. Aty ku e kërkon ligji, transferimi mbulohet nga një vendim përshtatshmërie ose nga klauzola standarde kontraktuale.'] },
        { heading: 'Kush e sheh emrin tuaj', body: ['Instruktorët shohin emrin, adresën e email-it dhe projektet tuaja. Studentët e tjerë të kyçur mund ta shohin në renditje emrin tuaj dhe numrin e moduleve të përfunduara, pasi të keni përfunduar një modul dhe të jeni ndër pesë të parët.'] },
        { heading: 'Sa gjatë i ruajmë', body: ['I ruajmë të dhënat derisa ta fshini llogarinë. Fshirja i heq menjëherë llogarinë, progresin, projektet dhe bisedat. Kopjet rezervë i përmbajnë ato edhe deri në 30 ditë, pastaj mbishkruhen.', 'Shënimet për një kontribut mbeten për aq kohë sa e kërkon ligji i kontabilitetit. Ato përmbajnë numrin e llogarisë suaj të mëparshme, por jo emrin ose email-in.'] },
        { heading: 'Të drejtat tuaja', body: ['Te faqja Llogaria mund t’i shkarkoni vetë të dhënat dhe ta fshini llogarinë. Mund të na kërkoni edhe t’i korrigjojmë ose t’i kufizojmë të dhënat, ose ta kundërshtoni përdorimin e tyre.', 'Mund të ankoheni te një autoritet për mbrojtjen e të dhënave: në Kosovë te Agjencia për Informim dhe Privatësi, në BE te autoriteti i vendit ku jetoni.'] },
      ],
    },
    cookies: {
      title: 'Politika e Kukive',
      intro: 'ShqipOps ruan vetëm atë që i duhet për të funksionuar. Nuk ka kuki reklamash, analitike ose gjurmimi, prandaj nuk ka as njoftim për kuki.',
      sections: [
        { heading: 'Çfarë ruhet në shfletuesin tuaj', body: ['Këto shënime janë domosdoshmërisht të nevojshme:'], list: ['token (kuki, 7 ditë): ju mban të kyçur', 'shqipops_token (ruajtje lokale, derisa të dilni): ju mban të kyçur', 'app_lang (ruajtje lokale, derisa ta fshini): e mban mend gjuhën tuaj'] },
        { heading: 'Faqet e tjera', body: ['Faqet e ShqipOps nuk ngarkojnë asgjë nga kompani të tjera. Nëse zgjidhni të kontribuoni, vazhdoni në faqen e vetë Stripe, ku zbatohet politika e kukive e Stripe.'] },
        { heading: 'Si t’i hiqni', body: ['Dalja nga llogaria i heq shënimet e kyçjes. Të tjerat mund t’i fshini në çdo kohë te cilësimet e shfletuesit.'] },
      ],
    },
    refunds: {
      title: 'Politika e Rimbursimit',
      intro: 'Kjo politikë vlen për kontributin e vetëm prej 19 dollarësh amerikanë.',
      sections: [
        { heading: '14 ditë, pa dhënë arsye', body: [`Mund të kërkoni rimbursim të plotë brenda 14 ditëve nga pagesa. Shkruani në ${sq.email} nga adresa e email-it të llogarisë suaj.`] },
        { heading: 'Si funksionon', body: ['Ne e kthejmë shumën e plotë në kartën me të cilën keni paguar, zakonisht brenda 14 ditëve nga mesazhi juaj. Pastaj hiqet shenja PRO. Mësimet, progresi dhe projektet tuaja nuk preken.'] },
        { heading: 'Pas 14 ditëve', body: ['Pas këtij afati zakonisht nuk i rimbursojmë kontributet, por na shkruani nëse diçka shkoi keq, për shembull një pagesë e dyfishtë. Të drejtat tuaja sipas ligjit për konsumatorin mbeten të paprekura.'] },
      ],
    },
  },
};
