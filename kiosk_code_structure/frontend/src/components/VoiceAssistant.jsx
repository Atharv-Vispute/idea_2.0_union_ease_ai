import React, { useState, useEffect, useRef } from 'react';
import { X, PhoneCall, MessageSquare } from 'lucide-react';
import { startListening } from '../ai/listen';
import { speak } from '../ai/speak';

const translations = {
  en: {
    helpCall: 'Help Call',
    listening: 'Listening...',
    thinking: 'Thinking...',
    speaking: 'Speaking...',
    tapMic: 'Tap the call button and speak',
    close: 'Close',
    greeting: "Hello! Welcome back to Union Bank. I'm UnionEase AI, your customer care assistant. How can I help you today?",
    loginRequired: 'Please login first to use the voice assistant.',
    needsMoreInfo: 'Please tell me what you need. I can check your balance, show recent transactions, transfer funds, or register a complaint.',
    transferAskDetails: 'Please tell me the beneficiary account number and amount to transfer.',
    transferAskAmount: 'How much would you like to transfer?',
    transferAskAccount: 'What is the beneficiary account number?',
    complaintAsk: 'Please describe your issue so I can raise a complaint for you.',
    transferConfirm: (to, amount) => `Confirm transfer of Rs.${amount.toFixed(2)} to ${to}? Say yes to confirm or no to cancel.`,
    transferCancelled: 'Transfer cancelled.',
    transferConfirmed: 'Transfer confirmed. Processing...',
    transferSuccess: (to, amount) => `Transfer of Rs.${amount.toFixed(2)} to ${to} is successful. Your updated balance is shown on the screen.`,
    complaintSuccess: (ticket) => `Your complaint has been registered successfully. Your ticket number is ${ticket}.`,
    fetchError: 'I could not process that request right now. Please try again in a moment.',
    languageSwitchSuccess: 'Language updated. How can I assist you next?',
    noAccount: 'I cannot find your account. Please login to continue.',
  },
  hi: {
    helpCall: 'मदद कॉल',
    listening: 'सुन रहे हैं...',
    thinking: 'सोच रहे हैं...',
    speaking: 'बोल रहे हैं...',
    tapMic: 'कॉल बटन पर टैप करके बोलें',
    close: 'बंद करें',
    greeting: 'नमस्ते! आपका स्वागत है Union बैंक में। मैं UnionEase AI आपकी सहायता के लिए हूँ। मैं आपकी कैसे मदद कर सकता हूँ?',
    loginRequired: 'कृपया वॉइस असिस्टेंट का उपयोग करने के लिए पहले लॉगिन करें।',
    needsMoreInfo: 'कृपया बताएं कि आपको क्या चाहिए। मैं आपका बैलेंस देख सकता हूँ, हाल की लेनदेन दिखा सकता हूँ, फंड ट्रांसफर कर सकता हूँ, या शिकायत दर्ज कर सकता हूँ।',
    transferAskDetails: 'कृपया लाभार्थी का खाता नंबर और राशि बताएं।',
    transferAskAmount: 'आप कितनी राशि भेजना चाहेंगे?',
    transferAskAccount: 'लाभार्थी का खाता नंबर क्या है?',
    complaintAsk: 'कृपया अपनी समस्या बताएं ताकि मैं आपके लिए शिकायत दर्ज कर सकूँ।',
    transferConfirm: (to, amount) => `क्या आप ₹${amount.toFixed(2)} ${to} को भेजना चाहते हैं? हां कहें तो पुष्ट करें या नहीं कहें तो रद्द करें।`,
    transferCancelled: 'ट्रांसफर रद्द किया गया।',
    transferConfirmed: 'ट्रांसफर की पुष्टि की गई। प्रक्रिया हो रही है...',
    transferSuccess: (to, amount) => `₹${amount.toFixed(2)} ${to} को सफलतापूर्वक भेज दिया गया है। आपका अद्यतित बैलेंस स्क्रीन पर दिखाया गया है।`,
    complaintSuccess: (ticket) => `आपकी शिकायत सफलतापूर्वक दर्ज कर ली गई है। आपकी टिकट नंबर है ${ticket}.`,
    fetchError: 'मैं अभी उस अनुरोध को संसाधित नहीं कर पा रहा हूँ। कृपया कुछ ही समय में पुन: प्रयास करें।',
    languageSwitchSuccess: 'भाषा अपडेट की गई। अब मैं आपकी कैसे मदद कर सकता हूँ?',
    noAccount: 'मैं आपका खाता नहीं ढूँढ पा रहा हूँ। कृपया जारी रखने के लिए लॉगिन करें।',
  },
  mr: {
    helpCall: 'मदत कॉल',
    listening: 'ऐकवत आहे...',
    thinking: 'विचार करीत आहे...',
    speaking: 'बोलत आहे...',
    tapMic: 'कॉल बटणावर टॅप करून बोला',
    close: 'बंद करा',
    greeting: 'नमस्कार! युनियन बँकेत परत स्वागत आहे. मी UnionEase AI तुमची सहाय्यक आहे. मी तुम्हाला कशी मदत करू?',
    loginRequired: 'कृपया व्हॉइस सहाय्यक वापरण्यासाठी प्रथम लॉगिन करा.',
    needsMoreInfo: 'कृपया मला सांगा तुम्हाला काय हवे आहे. मी तुमचे शिल्लक तपासू शकतो, अलीकडील व्यवहार दाखवू शकतो, निधी पाठवू शकतो किंवा तक्रार नोंदवू शकतो.',
    transferAskDetails: 'कृपया लाभार्थीचे खाते क्रमांक आणि रक्कम सांगा.',
    transferAskAmount: 'तुम्ही किती रक्कम पाठवू इच्छिता?',
    transferAskAccount: 'लाभार्थीचे खाते क्रमांक काय आहे?',
    complaintAsk: 'कृपया तुमची समस्या सांगा जेणेकरून मी तक्रार नोंदवू शकेन.',
    transferConfirm: (to, amount) => `₹${amount.toFixed(2)} ${to} ला पाठवायचे असल्याची पुष्टी करा. होय म्हणाल्यास पुष्टी करा किंवा नाही म्हणाल्यास रद्द करा.`,
    transferCancelled: 'ट्रान्सफर रद्द केले.',
    transferConfirmed: 'ट्रान्सफरची पुष्टी झाली आहे. प्रक्रिया सुरू आहे...',
    transferSuccess: (to, amount) => `₹${amount.toFixed(2)} ${to} यांना यशस्वीरित्या पाठवले गेले आहेत. तुमचे अद्ययावत शिल्लक स्क्रीनवर दाखवले जाईल.`,
    complaintSuccess: (ticket) => `तुमची तक्रार यशस्वीरित्या नोंद झाली आहे. तुमचा तिकीट क्रमांक आहे ${ticket}.`,
    fetchError: 'मी सध्या हा विनंती प्रक्रिया करू शकत नाही. कृपया काही वेळाने पुन्हा प्रयत्न करा.',
    languageSwitchSuccess: 'भाषा अद्यतनित केली गेली. मी आता तुम्हाला कशी मदत करू शकतो?',
    noAccount: 'मी तुमचे खाते शोधू शकत नाही. कृपया पुढे जाण्यासाठी लॉगिन करा.',
  },
  ta: {
    helpCall: 'உதவி அழைப்பு',
    listening: 'கேட்கப்படுகிறது...',
    thinking: 'கணிக்கும்...',
    speaking: 'பேசுகிறது...',
    tapMic: 'அழைப்பு பொத்தானை தட்டிவிட்டு பேசவும்',
    close: 'மூடு',
    greeting: 'வணக்கம்! யூனியன் வங்கிக்கு மீலாக வருகை. நான் UnionEase AI உங்கள் உதவியாளர். நான் உங்களுக்கு எப்படி உதவ முடியும்?',
    loginRequired: 'வாய் உதவியை பயன்படுத்த முதலில் உள்நுழைக.',
    needsMoreInfo: 'தயவு செய்து நீங்கள் என்ன தேவைப்படுகிறீர்கள் என்று கூறவும். நான் உங்கள் இருப்பைச் சரிபார்க்கலாம், சமீபத்திய பரிவர்த்தனைகளை காண்பிக்கலாம், பணம் அனுப்பலாம் அல்லது புகாரை பதிவுசெய்யலாம்.',
    transferAskDetails: 'தயவு செய்து பெறுநரின் கணக்கு எண் மற்றும் தொகையை சொல்லவும்.',
    transferAskAmount: 'உங்களுக்கு எவ்வளவு தொகை அனுப்ப வேண்டும்?',
    transferAskAccount: 'பெறுநரின் கணக்கு எண் என்ன?',
    complaintAsk: 'தயவு செய்து உங்கள் பிரச்சனையை விவரிக்கவும் zodat நான் ஒரு புகாரை பதிவுசெய்ய முடியும்.',
    transferConfirm: (to, amount) => `₹${amount.toFixed(2)} ஐ ${to}க்கு அனுப்ப விரும்புகிறீர்களா? உறுதிசெய்ய 'ஆம்' என்று சொல்லவும் அல்லது 'இல்லை' என்றால் ரத்து செய்யவும்.`,
    transferCancelled: 'பரிமாற்றம் ரத்து செய்யப்பட்டது.',
    transferConfirmed: 'பரிமாற்றம் உறுதிசெய்யப்பட்டது. செயலாக்கப்படுகிறது...',
    transferSuccess: (to, amount) => `₹${amount.toFixed(2)} ${to}க்கு வெற்றிகரமாக அனுப்பி வாய்ப்பு. உங்கள் புதுப்பிக்கப்பட்ட இருப்பு திரையில் காண்பிக்கப்படும்.`,
    complaintSuccess: (ticket) => `உங்கள் புகார் வெற்றிகரமாக பதிவுசெய்யப்பட்டது. உங்கள் டிக்கெட் எண் ${ticket}.`,
    fetchError: 'இப்போது அந்த கோரிக்கையை நான் செயலாக்க இயலவில்லை. சில நொடிகளில் மீண்டும் முயற்சிக்கவும்.',
    languageSwitchSuccess: 'மொழி புதுப்பிக்கப்பட்டது. இனி நான் உங்கள் உதவிக்கு எப்படி உதவலாம்?',
    noAccount: 'உங்கள் கணக்கைத் தேட முடியவில்லை. தொடர உள்நுழைக.',
  },
  bn: {
    helpCall: 'সাহায্য কল',
    listening: 'শোনা হচ্ছে...',
    thinking: 'ভাবছি...',
    speaking: 'বলে চলেছে...',
    tapMic: 'কল বোতামে ট্যাপ করে বলুন',
    close: 'বন্ধ করুন',
    greeting: 'নমস্কার! ইউনিয়ন ব্যাংকে আপনার পুনরাগমন। আমি UnionEase AI, আপনার সহকারী। আমি কীভাবে সাহায্য করতে পারি?',
    loginRequired: 'ভয়েস সহকারী ব্যবহার করতে দয়া করে প্রথমে লগইন করুন।',
    needsMoreInfo: 'অনুগ্রহ করে বলুন আপনি কী চান। আমি আপনার ব্যালেন্স দেখতে পারি, সাম্প্রতিক লেনদেন দেখাতে পারি, তহবিল স্থানান্তর করতে পারি, বা অভিযোগ নিবন্ধন করতে পারি।',
    transferAskDetails: 'দয়া করে প্রাপকের অ্যাকাউন্ট নম্বর এবং পরিমাণ বলুন।',
    transferAskAmount: 'আপনি কত টাকা স্থানান্তর করতে চান?',
    transferAskAccount: 'প্রাপকের অ্যাকাউন্ট নম্বর কী?',
    complaintAsk: 'দয়া করে আপনার সমস্যা বর্ণনা করুন যাতে আমি একটি অভিযোগ নিবন্ধন করতে পারি।',
    transferConfirm: (to, amount) => `₹${amount.toFixed(2)} ${to} -এ পাঠাতে চান কি? নিশ্চিত করতে হ্যাঁ বলুন বা না বলুন রদ করতে.`,
    transferCancelled: 'স্থানান্তর বাতিল করা হয়েছে।',
    transferConfirmed: 'স্থানান্তর নিশ্চিত করা হয়েছে। প্রক্রিয়া করা হচ্ছে...',
    transferSuccess: (to, amount) => `₹${amount.toFixed(2)} আপনার প্রাপকের অ্যাকাউন্টে সফলভাবে পাঠানো হয়েছে। আপনার হালনাগাদ ব্যালেন্স স্ক্রিনে দেখানো হবে।`,
    complaintSuccess: (ticket) => `আপনার অভিযোগ সফলভাবে নিবন্ধিত হয়েছে। আপনার টিকিট নম্বর ${ticket}.`,
    fetchError: 'আমি এখন সেই অনুরোধটি প্রক্রিয়া করতে পারছি না। অনুগ্রহ করে একটু পরে আবার চেষ্টা করুন।',
    languageSwitchSuccess: 'ভাষা আপডেট করা হয়েছে। এখন কিভাবে আপনাকে সাহায্য করতে পারি?',
    noAccount: 'আমি আপনার অ্যাকাউন্ট খুঁজে পাচ্ছি না। অনুগ্রহ করে চালিয়ে যেতে লগইন করুন।',
  },
  gu: {
    helpCall: 'સહાય કોલ',
    listening: 'શુનાઈ રહી છે...',
    thinking: 'વિચાર કરી રહ્યું છે...',
    speaking: 'બોલી રહ્યું છે...',
    tapMic: 'કોલ બટન પર ટેપ કરીને બોલો',
    close: 'બંધ',
    greeting: 'નમસ્તે! યુનિયન બેન્કમાં પાછા સ્વાગત છે. હું UnionEase AI તમારી સહાય માટે છું. હું તમારી કેવી રીતે મદદ કરી શકું?',
    loginRequired: 'કૃપા કરીને વોઇસ સહાયક ઉપયોગ કરવા માટે સૌથી પહેલા લૉગિન કરો.',
    needsMoreInfo: 'કૃપા કરીને જણાવો કે તમને શું જોઈએ છે. હું તમારો બેલેન્સ તપાસી શકું છું, તાજેતરના ટ્રાન્ઝેક્શન્સ બતાવી શકું છું, ફંડ ટ્રાન્સફર કરી શકું છું અથવા ફરિયાદ નોંધાવી શકું છું.',
    transferAskDetails: 'કૃપા કરીને લાભાર્થીનું ખાતા નંબર અને રકમ જણાવો.',
    transferAskAmount: 'તમે કેટલી રકમ મોકલવા માંગો છો?',
    transferAskAccount: 'લાભાર્થીનું ખાતા નંબર શું છે?',
    complaintAsk: 'કૃપા કરીને તમારી સમસ્યા વર્ણવો જેથી હું ફરિયાદ નોંધાવી શકું.',
    transferConfirm: (to, amount) => `₹${amount.toFixed(2)} ${to} પર મોકલવા માંગો છો? પુષ્ટિ કરવા માટે હા કહીો અથવા રદ કરવા માટે ના કહો.`,
    transferCancelled: 'ટ્રાન્ઝફર રદ થઈ ગઈ.',
    transferConfirmed: 'ટ્રાન્ઝફરની પોષ્ટી થઇ છે. પ્રક્રિયા કરવામાં આવી રહી છે...',
    transferSuccess: (to, amount) => `₹${amount.toFixed(2)} ${to} પર સફળતાપૂર્વક મોકલવામાં આવી છે. તમારું અપડેટ બેલેન્સ સ્ક્રીનમાં દર્શાવવામાં આવશે.`,
    complaintSuccess: (ticket) => `તમારી ફરિયાદ સફળતાપૂર્વક નોંધાઈ છે. તમારું ટિકિટ નંબર ${ticket} છે.`,
    fetchError: 'હું તે વિનંતી હવે પ્રક્રિયા કરી શકતો નથી. કૃપા કરીને થોડા પછી ફરી પ્રયાસ કરો.',
    languageSwitchSuccess: 'ભાષા અપડેટ થઈ ગઈ છે. હવે હું કેવી રીતે મદદ કરી શકું?',
    noAccount: 'હું તમારું ખાતું શોધી શકતો નથી. કૃપા કરીને આગળ વધવા માટે લૉગિન કરો.',
  },
  pa: {
    helpCall: 'ਸਹਾਇਤਾ ਕਾਲ',
    listening: 'ਸੁਣ ਰਹੇ ਹਾਂ...',
    thinking: 'ਸੋਚ ਰਿਹਾ ਹੈ...',
    speaking: 'ਬੋਲ ਰਿਹਾ ਹੈ...',
    tapMic: 'ਕਾਲ ਬਟਨ ਨੂੰ ਦਬਾ ਕੇ ਬੋਲੋ',
    close: 'ਬੰਦ ਕਰੋ',
    greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਯੂਨੀਅਨ ਬੈਂਕ ਵਿੱਚ ਵਾਪਸੀ ਤੇ ਸਵਾਗਤ ਹੈ। ਮੈਂ UnionEase AI ਤੁਹਾਡੀ ਮਦਦ ਲਈ ਹਾਂ। ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
    loginRequired: 'ਕਿਰਪਾ ਕਰਕੇ ਵੌਇਸ ਸਹਾਇਕ ਵਰਤਣ ਲਈ ਪਹਿਲਾਂ ਲੌਗਇਨ ਕਰੋ।',
    needsMoreInfo: 'ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਤੁਹਾਨੂੰ ਕੀ ਚਾਹੀਦਾ ਹੈ। ਮੈਂ ਤੁਹਾਡਾ ਬੈਲੈਂਸ ਚੈੱਕ ਕਰ ਸਕਦਾ ਹਾਂ, ਹਾਲੀਆ ਲੈਣ-ਦੇਣ ਦਿਖਾ ਸਕਦਾ ਹਾਂ, ਫੰਡ ਟ੍ਰਾਂਸਫਰ ਕਰ ਸਕਦਾ ਹਾਂ, ਜਾਂ ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰ ਸਕਦਾ ਹਾਂ।',
    transferAskDetails: 'ਕਿਰਪਾ ਕਰਕੇ ਲਾਭਪਾਤਰੀ ਦਾ ਖਾਤਾ ਨੰਬਰ ਅਤੇ ਰਕਮ ਦੱਸੋ।',
    transferAskAmount: 'ਤੁਸੀਂ ਕਿੰਨੀ ਰਕਮ ਭੇਜਣੀ ਚਾਹੁੰਦੇ ਹੋ?',
    transferAskAccount: 'ਲਾਭਪਾਤਰੀ ਦਾ ਖਾਤਾ ਨੰਬਰ ਕੀ ਹੈ?',
    complaintAsk: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਸਮੱਸਿਆ ਦਾ ਵੇਰਵਾ ਦਿਓ ਤਾਂ ਜੋ ਮੈਂ ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰ ਸਕਾਂ।',
    transferConfirm: (to, amount) => `ਕੀ ਤੁਸੀਂ ₹${amount.toFixed(2)} ${to} ਨੂੰ ਭੇਜਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਪੁਸ਼ਟੀ ਕਰਨ ਲਈ ਹਾਂ ਕਹੋ ਜਾਂ ਰੱਦ ਕਰਨ ਲਈ ਨਹੀਂ ਕਹੋ।`,
    transferCancelled: 'ਟ੍ਰਾਂਸਫਰ ਰੱਦ ਕੀਤਾ ਗਿਆ।',
    transferConfirmed: 'ਟ੍ਰਾਂਸਫਰ ਦੀ ਪੁਸ਼ਟੀ ਕੀਤੀ ਗਈ। ਪ੍ਰਕਿਰਿਆ ਕੀਤੀ ਜਾ ਰਹੀ ਹੈ...',
    transferSuccess: (to, amount) => `₹${amount.toFixed(2)} ${to} ਨੂੰ ਸਫਲਤਾਪੂਰਕ ਭੇਜ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਤੁਹਾਡਾ ਅਪਡੇਟ ਬੈਲੈਂਸ ਸਕਰੀਨ ਤੇ ਦਰਸਾਇਆ ਜਾਵੇਗਾ।`,
    complaintSuccess: (ticket) => `ਤੁਹਾਡੀ ਸ਼ਿਕਾਇਤ ਸਫਲਤਾਪੂਰਕ ਦਰਜ ਕੀਤੀ ਗਈ ਹੈ। ਤੁਹਾਡੀ ਟਿਕਟ ਨੰਬਰ ${ticket} ਹੈ।`,
    fetchError: 'ਮੈਂ ਹੁਣ ਇਸ ਬੇਨਤੀ ਨੂੰ ਪ੍ਰਕਿਰਿਆ ਨਹੀਂ ਕਰ ਸਕਦਾ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਸਮੇਂ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    languageSwitchSuccess: 'ਭਾਸ਼ਾ ਅਪਡੇਟ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ। ਹੁਣ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰਾਂ?',
    noAccount: 'ਮੈਂ ਤੁਹਾਡਾ ਖਾਤਾ ਨਹੀਂ ਲੱਭ ਸਕਦਾ। ਕਿਰਪਾ ਕਰਕੇ ਅੱਗੇ ਵਧਣ ਲਈ ਲੌਗਇਨ ਕਰੋ।',
  },
  te: {
    helpCall: 'సహాయం కాల్',
    listening: 'వినబడుతోంది...',
    thinking: 'ఆలోచిస్తోంది...',
    speaking: 'పలుకుతోంది...',
    tapMic: 'కాల్ బటన్‌ను తాకి మాట్లాడండి',
    close: 'మూచి వేయండి',
    greeting: 'నమస్తే! యూనియన్ బ్యాంకుకు తిరిగి స్వాగతం. నేను UnionEase AI మీ సహాయకుడు. నేను మీకు ఎలా సహాయం చేయగలను?',
    loginRequired: 'దయచేసి వాయిస్ అసిస్టెంట్ ఉపయోగించడానికి ముందుగా లాగిన్ చేయండి.',
    needsMoreInfo: 'దయచేసి మీరు ఏం కావాలో చెప్పండి. నేను మీ బ్యాలెన్స్‌ను తనిఖీ చేయగలను, తాజా లావాదేవీలు చూపించగలను, నిధులను పంపగలను లేదా ఫిర్యాదు నమోదు చేయగలను.',
    transferAskDetails: 'దయచేసి బెనిఫిషియరీ అకౌంట్ నంబర్ మరియు అమౌంట్ చెప్పండి.',
    transferAskAmount: 'మీరు ఎంత మొత్తం పంపాలనుకుంటున్నారు?',
    transferAskAccount: 'బెనిఫిషియరీ ఖాతా నంబర్ ఏమిటి?',
    complaintAsk: 'దయచేసి మీ సమస్యను వివరించండి, నేను ఫిర్యాదును నమోదు చేయగలను.',
    transferConfirm: (to, amount) => `₹${amount.toFixed(2)} ${to} కి పంపాలని మీరు భావిస్తున్నారా? ధృవీకరించడానికి అవును అని చెప్పండి లేదా రద్దు చేయడానికి కాదు అని చెప్పండి.`,
    transferCancelled: 'ట్రాన్స్ఫర్ రద్దు చేయబడింది.',
    transferConfirmed: 'ట్రాన్స్ఫర్ ధృవీకరించబడింది. ప్రాసెస్ అవుతోంది...',
    transferSuccess: (to, amount) => `₹${amount.toFixed(2)} ${to} కు విజయవంతంగా పంపబడింది. మీ నవీకరించిన బ్యాలెన్స్ స్క్రీన్‌పై చూపబడుతుంది.`,
    complaintSuccess: (ticket) => `మీ ఫిర్యాదు విజయవంతంగా నమోదైంది. మీ టికెట్ నంబర్ ${ticket}.`,
    fetchError: 'నేను ఇప్పుడే ఆ అభ్యర్థనను ప్రాసెస్ చేయలేకపోతున్నాను. దయచేసి కొంత సమయానికి తర్వాత మళ్లీ ప్రయత్నించండి.',
    languageSwitchSuccess: 'భాషను నవీకరించాం. ఇప్పుడు నేను మీకు ఎలా సహాయం చేయగలను?',
    noAccount: 'నేను మీ ఖాతాను కనుగొనలేకపోతున్నాను. దయచేసి కొనసాగడానికి లాగిన్ చేయండి.',
  },
};

export default function VoiceAssistant({ lang, onClose }) {
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [currentLang, setCurrentLang] = useState(lang);
  const t = translations?.[currentLang] || translations?.en;
  const [greetingPlayed, setGreetingPlayed] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [transferPayload, setTransferPayload] = useState({ toAccount: '', amount: null });

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    setCurrentLang(lang);
  }, [lang]);

  const speakText = async (text, lang = currentLang) => {
    setResponse(text);
    await speak(text, lang);
  };

  const fetchBalance = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/account/balance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('balance fetch failed');
      const data = await res.json();
      return Number(data.balance);
    } catch (err) {
      console.error(err);
      throw new Error(t.fetchError);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/account/transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('transactions fetch failed');
      const data = await res.json();
      return data.transactions || [];
    } catch (err) {
      console.error(err);
      throw new Error(t.fetchError);
    }
  };

  const sendTransfer = async (toAccount, amount) => {
    try {
      const res = await fetch(`${API_BASE}/api/account/transfer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ to_account: toAccount, amount, description: 'Voice assistant transfer' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Transfer failed');
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const registerComplaint = async (description) => {
    try {
      const res = await fetch(`${API_BASE}/api/complaint/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ description })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Complaint failed');
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const parseIntent = (text) => {
    const lower = text.toLowerCase();

    const complaintKeywords = /(complaint|issue|problem|fraud|dispute)/i;
    const transactionKeywords = /(transaction|statement|recent|history|mini)/i;
    const transferKeywords = /(transfer|send|pay|fund|deposit)/i;
    const transferContext = /(to|account|beneficiary|UB|rupees|amount|pay)/i;
    const balanceKeywords = /(balance|how much|remaining|left|available)/i;

    if (complaintKeywords.test(lower)) return 'complaint';
    if (transactionKeywords.test(lower)) return 'transactions';
    if (transferKeywords.test(lower) && transferContext.test(lower)) return 'transfer';
    if (balanceKeywords.test(lower)) return 'balance';

    return null;
  };

  const parseAmountFromText = (text) => {
    const cleaned = text.replace(/,/g, '').toLowerCase();
    const currencyMatch = cleaned.match(/(?:rs\.?|rupees?)\s*([0-9]+(?:\.[0-9]+)?)/i) || cleaned.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:rs\.?|rupees?)/i);
    let amount = currencyMatch ? Number(currencyMatch[1]) : null;

    if (!amount) {
      const wordMatch = cleaned.match(/([0-9]+(?:\.[0-9]+)?)\s*(thousand|k|lakh|lac)/i);
      if (wordMatch) {
        amount = Number(wordMatch[1]);
        const unit = wordMatch[2].toLowerCase();
        if (unit === 'thousand' || unit === 'k') amount *= 1000;
        if (unit === 'lakh' || unit === 'lac') amount *= 100000;
      }
    }

    // Fallback: extract any number as amount
    if (!amount) {
      const plainNumber = cleaned.match(/(\d+(?:\.\d{1,2})?)/);
      amount = plainNumber ? Number(plainNumber[0]) : null;
    }

    return amount;
  };

  const normalizeAccountNumber = (raw) => {
    if (!raw) return '';
    return raw.replace(/\s+/g, '').toUpperCase();
  };

  const parseTransferDetails = (text) => {
    const accountPatterns = [
      /\bUB[0-9]{6,}\b/i,
      /\b(?:account|acc|a\/c|a c)\s*(?:number|no\.?|nº|n)?\s*[:\-]?\s*([A-Za-z0-9]+)/i,
      /\bto\s*(?:account|acc|a\/c|a c)\s*([A-Za-z0-9]+)/i,
      /\bbeneficiary\s*(?:account)?\s*(?:number|no\.?|n)?\s*[:\-]?\s*([A-Za-z0-9]+)/i
    ];

    let toAccount = '';
    for (const pattern of accountPatterns) {
      const match = text.match(pattern);
      if (match) {
        toAccount = match[1] || match[0];
        break;
      }
    }
    toAccount = normalizeAccountNumber(toAccount);
    const amount = parseAmountFromText(text);

    return { toAccount, amount };
  };

  const handleUserQuery = async (query) => {
    setTranscript(query);
    setResponse('');
    setPendingAction(null);
    setTransferPayload({ toAccount: '', amount: null });

    if (!token) {
      speakText(t.loginRequired);
      return;
    }

    const intent = parseIntent(query);
    if (!intent) {
      speakText(t.needsMoreInfo);
      return;
    }

    try {
      if (intent === 'balance') {
        const balance = await fetchBalance();
        const text = currentLang === 'hi'
          ? `आपका वर्तमान उपलब्ध बैलेंस ₹${balance.toFixed(2)} है।`
          : `Your current available balance is ₹${balance.toFixed(2)}.`;
        speakText(text);
        return;
      }

      if (intent === 'transactions') {
        const transactions = await fetchTransactions();
        if (transactions.length === 0) {
          const text = currentLang === 'hi'
            ? 'आपके पास कोई हाल की लेनदेन रिकॉर्ड नहीं हैं।'
            : 'You have no recent transactions.';
          speakText(text);
          return;
        }

        const latest = transactions.slice(0, 3).map((tx) => {
          const type = tx.type === 'credit' ? (currentLang === 'hi' ? 'क्रेडिट' : 'credit') : (currentLang === 'hi' ? 'डेबिट' : 'debit');
          return `${type} ₹${Number(tx.amount).toFixed(2)}: ${tx.description}`;
        });

        const summary = currentLang === 'hi'
          ? `आपके हाल के लेनदेन: ${latest.join(', ')}.`
          : `Your recent transactions are: ${latest.join(', ')}.`;
        speakText(summary);
        return;
      }

      if (intent === 'complaint') {
        const complaintText = query;
        const isDescriptive = complaintText.length > 35;
        if (!isDescriptive) {
          setPendingAction('complaint');
          speakText(t.complaintAsk);
          return;
        }

        const result = await registerComplaint(complaintText);
        speakText(t.complaintSuccess(result.ticket_number));
        return;
      }

      if (intent === 'transfer') {
        const details = parseTransferDetails(query);
        const accountSpecified = Boolean(details.toAccount);
        const amountSpecified = details.amount != null;

        if (accountSpecified && amountSpecified) {
          setPendingAction('confirm_transfer');
          setTransferPayload({ toAccount: details.toAccount, amount: details.amount });
          speakText(t.transferConfirm(details.toAccount, details.amount));
          return;
        }

        setPendingAction('transfer');
        setTransferPayload((prev) => ({
          toAccount: details.toAccount || prev.toAccount,
          amount: details.amount || prev.amount
        }));

        if (!accountSpecified) {
          speakText(t.transferAskAccount);
          return;
        }

        if (!amountSpecified) {
          speakText(t.transferAskAmount);
          return;
        }
      }
    } catch (err) {
      const errorText = err?.message || t.fetchError;
      speakText(errorText);
    }
  };

  const handleFollowup = async (query) => {
    if (!pendingAction) {
      await handleUserQuery(query);
      return;
    }

    if (pendingAction === 'confirm_transfer') {
      const lowerQuery = query.toLowerCase();
      const isYes = /(yes|yeah|yep|confirm|sure|okay|ok)/i.test(lowerQuery);
      const isNo = /(no|nope|cancel|stop)/i.test(lowerQuery);

      if (isYes) {
        setPendingAction(null);
        speakText(t.transferConfirmed);
        try {
          await sendTransfer(transferPayload.toAccount, transferPayload.amount);
          speakText(t.transferSuccess(transferPayload.toAccount, transferPayload.amount));
        } catch (err) {
          speakText(err.message || t.fetchError);
        }
        return;
      }

      if (isNo) {
        setPendingAction(null);
        setTransferPayload({ toAccount: '', amount: null });
        speakText(t.transferCancelled);
        return;
      }

      speakText(t.transferConfirm(transferPayload.toAccount, transferPayload.amount));
      return;
    }

    if (pendingAction === 'transfer') {
      const details = parseTransferDetails(query);
      const toAccount = transferPayload.toAccount || details.toAccount;
      const amount = transferPayload.amount || details.amount;

      if (!toAccount || !amount) {
        setTransferPayload((prev) => ({
          toAccount: toAccount || prev.toAccount,
          amount: amount || prev.amount
        }));

        if (!toAccount) {
          speakText(t.transferAskAccount);
          return;
        }

        if (!amount) {
          speakText(t.transferAskAmount);
          return;
        }
      }

      setPendingAction(null);
      try {
        await sendTransfer(toAccount, amount);
        speakText(t.transferSuccess(toAccount, amount));
      } catch (err) {
        speakText(err.message || t.fetchError);
      }
      return;
    }

    await handleUserQuery(query);
  };

  const handleMicClick = () => {
    if (!greetingPlayed) {
      setGreetingPlayed(true);
      speak(t.greeting, currentLang);
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop?.();
      setIsListening(false);
      return;
    }

    const listener = startListening(
      {
        onStart: () => setIsListening(true),
        onResult: async (resultText, detectedLang) => {
          setTranscript(resultText);
          if (detectedLang && detectedLang !== currentLang) {
            setCurrentLang(detectedLang);
            speak(t.languageSwitchSuccess, detectedLang);
          }
          if (pendingAction) {
            await handleFollowup(resultText);
          } else {
            await handleUserQuery(resultText);
          }
        },
        onEnd: () => setIsListening(false),
        onError: (error) => {
          console.error('Voice assistant error:', error);
          setIsListening(false);
          speak(t.fetchError, currentLang);
        },
      },
      currentLang,
      { interimResults: false, continuous: false }
    );

    if (!listener) {
      speak(t.fetchError, currentLang);
      return;
    }

    recognitionRef.current = listener;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-linear-to-br from-slate-900 to-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-slate-700">
          <div className="flex items-center gap-3">
            <PhoneCall className="text-cyan-400" size={24} />
            <div>
              <h2 className="text-2xl font-bold text-white">{t.helpCall}</h2>
              <p className="text-sm text-slate-400">{currentLang === 'hi' ? 'कस्टमर केयर वॉइस असिस्टेंट' : 'Customer care voice assistant'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 bg-slate-800 hover:bg-slate-700 transition">
            <X size={20} className="text-slate-200" />
          </button>

        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setCurrentLang('en')}
            className={`py-2 rounded-xl text-sm font-semibold ${currentLang === 'en' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          >English</button>
          <button
            type="button"
            onClick={() => setCurrentLang('hi')}
            className={`py-2 rounded-xl text-sm font-semibold ${currentLang === 'hi' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          >हिंदी</button>
        </div>

        {transcript && (
          <div className="mb-4 p-4 rounded-2xl bg-slate-800 border border-slate-700 text-slate-200 text-sm">
            <strong className="block text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">{currentLang === 'hi' ? 'कहा गया' : 'You said'}</strong>
            <p>{transcript}</p>
          </div>
        )}

        {response && (
          <div className="mb-5 p-4 rounded-2xl bg-cyan-950 border border-cyan-700 text-cyan-100 text-sm">
            <strong className="block text-xs uppercase tracking-[0.2em] text-cyan-200 mb-2">{currentLang === 'hi' ? 'सहायता' : 'Assistant'}</strong>
            <p>{response}</p>
          </div>
        )}

        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={handleMicClick}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-transform ${isListening ? 'scale-105 bg-red-600 shadow-red-500/40 shadow-lg' : 'bg-cyan-500 shadow-cyan-500/30 hover:scale-105'}`}
          >
            <PhoneCall size={36} className="text-white" />
          </button>
          <p className="text-sm text-slate-400 text-center">{isListening ? t.listening : t.tapMic}</p>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700 text-xs text-slate-500 text-center">
          {currentLang === 'hi'
            ? 'कृपया स्पष्ट रूप से बोलें और छोटी वाक्य इस्तेमाल करें।'
            : 'Please speak clearly and use short sentences.'}
        </div>
      </div>
    </div>
  );
}
