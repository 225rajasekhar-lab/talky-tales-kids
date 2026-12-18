import React, { useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, ScrollView, Pressable, StyleSheet,
  Animated, Platform, Alert
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import * as Speech from "expo-speech";

const LANGUAGES = [
  { code:"en", name:"English" }, { code:"te", name:"తెలుగు" },
  { code:"hi", name:"हिन्दी" }, { code:"es", name:"Español" },
  { code:"fr", name:"Français" }, { code:"ar", name:"العربية" },
  { code:"pt", name:"Português" }, { code:"bn", name:"বাংলা" }
];

const COPY = {
  en:{hello:"Hello, little friend!",home:"What shall we do today?",animals:"Talking Animals",stories:"Story Time",learn:"Learning Zone",games:"Mini Games",bed:"Bedtime",parent:"Parent Zone",back:"Home",choose:"Choose a friend!",speak:"Tap an animal to hear it talk.",storyTitle:"The Helpful Friends",story:"One sunny day, Leo the lion saw a little bird who needed help. Ellie the elephant and Coco the monkey came too. Together they helped the bird find its nest. The friends learned that helping each other makes everyone happy. The end!",fact:"Did you know?",question:"Which animal is the biggest land animal?",correct:"Elephant! Great job!",next:"Next",language:"Choose language",parentInfo:"Grown-ups: settings and language choices belong here. No child account or personal details are needed.",sound:"Animal Sounds",colors:"Colors",numbers:"Numbers",abc:"ABC"},
  te:{hello:"హలో చిన్నారి మిత్రమా!",home:"ఈరోజు ఏం చేద్దాం?",animals:"మాట్లాడే జంతువులు",stories:"కథల సమయం",learn:"నేర్చుకునే ప్రదేశం",games:"చిన్న ఆటలు",bed:"నిద్ర కథలు",parent:"తల్లిదండ్రుల విభాగం",back:"హోమ్",choose:"నీ స్నేహితుడిని ఎంచుకో!",speak:"జంతువును తాకితే అది మాట్లాడుతుంది.",storyTitle:"సహాయం చేసే స్నేహితులు",story:"ఒక రోజు లియో సింహానికి ఒక చిన్న పక్షి కనిపించింది. దానికి సహాయం కావాలి. ఏనుగు ఎల్లీ, కోతి కోకో కూడా వచ్చాయి. అందరూ కలిసి పక్షి గూటిని కనుగొన్నారు. ఒకరికొకరు సహాయం చేస్తే అందరూ సంతోషంగా ఉంటారని నేర్చుకున్నారు. శుభం!",fact:"నీకు తెలుసా?",question:"భూమిపై అతిపెద్ద జంతువు ఏది?",correct:"ఏనుగు! భలే చెప్పావు!",next:"తర్వాత",language:"భాష ఎంచుకో",parentInfo:"పెద్దల కోసం: సెట్టింగులు, భాష ఎంపికలు ఇక్కడ ఉంటాయి. పిల్లల వ్యక్తిగత వివరాలు అవసరం లేదు.",sound:"జంతువుల శబ్దాలు",colors:"రంగులు",numbers:"సంఖ్యలు",abc:"అక్షరాలు"},
  hi:{hello:"नमस्ते नन्हे दोस्त!",home:"आज क्या करें?",animals:"बोलने वाले जानवर",stories:"कहानी का समय",learn:"सीखने की दुनिया",games:"छोटे खेल",bed:"सोने की कहानी",parent:"माता-पिता",back:"होम",choose:"अपना दोस्त चुनो!",speak:"जानवर को छूकर उसकी आवाज़ सुनो.",storyTitle:"मददगार दोस्त",story:"एक दिन शेर लियो ने एक छोटी चिड़िया की मदद की। हाथी ऐली और बंदर कोको भी आए। सबने मिलकर चिड़िया का घोंसला ढूँढा। सबने सीखा कि एक-दूसरे की मदद करना अच्छा है।",fact:"क्या तुम्हें पता है?",question:"सबसे बड़ा ज़मीनी जानवर कौन है?",correct:"हाथी! शाबाश!",next:"आगे",language:"भाषा चुनें",parentInfo:"बड़ों के लिए सेटिंग्स। बच्चे की निजी जानकारी की ज़रूरत नहीं है।",sound:"जानवरों की आवाज़",colors:"रंग",numbers:"गिनती",abc:"अक्षर"}
};

const ANIMALS = [
  {id:"lion",name:"Leo",emoji:"🦁",kind:"Lion",line:{en:"Roar! I am Leo the lion. I am brave and kind!",te:"గర్జన! నేను లియో సింహాన్ని. నేను ధైర్యవంతుడిని, మంచివాడిని!",hi:"दहाड़! मैं लियो शेर हूँ। मैं बहादुर और दयालु हूँ!"},color:["#FFB347","#FF7B54"],fact:"Lions live in groups called prides."},
  {id:"elephant",name:"Ellie",emoji:"🐘",kind:"Elephant",line:{en:"Hello! I am Ellie. I have a long trunk!",te:"హలో! నేను ఎల్లీ ఏనుగును. నాకు పొడవైన తొండం ఉంది!",hi:"नमस्ते! मैं ऐली हाथी हूँ। मेरी लंबी सूँड़ है!"},color:["#A7C7E7","#6C9BCF"],fact:"Elephants use their trunks to smell, drink and grab things."},
  {id:"monkey",name:"Coco",emoji:"🐵",kind:"Monkey",line:{en:"Ooh ooh! I am Coco. Let's have fun!",te:"ఊఊ! నేను కోకో కోతిని. సరదాగా ఆడుకుందాం!",hi:"ऊ ऊ! मैं कोको बंदर हूँ। चलो खेलें!"},color:["#D9A066","#A66A3F"],fact:"Many monkeys use their tails to help them balance."},
  {id:"panda",name:"Pip",emoji:"🐼",kind:"Panda",line:{en:"Hi! I am Pip the panda. Bamboo is yummy!",te:"హాయ్! నేను పిప్ పాండాను. వెదురు నాకు ఇష్టం!",hi:"नमस्ते! मैं पिप पांडा हूँ। मुझे बाँस पसंद है!"},color:["#C7D9B7","#7DAD78"],fact:"Giant pandas mostly eat bamboo."},
  {id:"rabbit",name:"Ruby",emoji:"🐰",kind:"Rabbit",line:{en:"Hello! I am Ruby. I love to hop!",te:"హలో! నేను రూబీ కుందేలును. గెంతడం నాకిష్టం!",hi:"नमस्ते! मैं रूबी खरगोश हूँ। मुझे कूदना पसंद है!"},color:["#F7C8D0","#E88FA5"],fact:"A rabbit's long ears help it hear sounds."},
  {id:"giraffe",name:"Gigi",emoji:"🦒",kind:"Giraffe",line:{en:"I'm Gigi! I can reach the tallest leaves!",te:"నేను గిగి! ఎత్తైన ఆకులను కూడా అందుకోగలను!",hi:"मैं गीगी हूँ! मैं ऊँची पत्तियाँ खा सकती हूँ!"},color:["#F9D976","#E9A23B"],fact:"Giraffes are the tallest land animals."}
];

const STRINGS = {
  en:{...COPY.en}, te:{...COPY.te}, hi:{...COPY.hi}
};
function App(){
  const [lang,setLang]=useState("en");
  const [screen,setScreen]=useState("home");
  const [selected,setSelected]=useState(ANIMALS[0]);
  const [age,setAge]=useState("2–5");
  const [storyStep,setStoryStep]=useState(0);
  const [score,setScore]=useState(0);
  const [showFact,setShowFact]=useState(false);
  const t=STRINGS[lang]||STRINGS.en;

  const say=(text)=>{
    try {
      Speech.stop();
      Speech.speak(text,{language:lang==="te"?"te-IN":lang==="hi"?"hi-IN":lang==="es"?"es-ES":lang==="fr"?"fr-FR":lang==="ar"?"ar-SA":lang==="pt"?"pt-BR":lang==="bn"?"bn-BD":"en-US",rate:0.88,pitch:1.08});
    } catch(e) {}
  };
  const animalLine=(a)=>a.line[lang]||a.line.en;
  const chooseAnimal=(a)=>{setSelected(a);setScreen("animal");setShowFact(false);say(animalLine(a));};
  const title=(s)=> <Text style={styles.sectionTitle}>{s}</Text>;
  const tile=(emoji,label,onPress,colors=["#FFF0C2","#FFE0A3"])=>(
    <Pressable onPress={onPress} style={({pressed})=>[styles.tile,{transform:[{scale:pressed?0.97:1}]}]}>
      <LinearGradient colors={colors} style={styles.tileGradient}>
        <Text style={styles.tileEmoji}>{emoji}</Text><Text style={styles.tileText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
  const header=()=>(
    <View style={styles.header}>
      <Pressable onPress={()=>setScreen("home")} style={styles.logo}><Text style={{fontSize:25}}>🐾</Text></Pressable>
      <View style={{flex:1}}><Text style={styles.brand}>TALKY TALES</Text><Text style={styles.tag}>Little friends, big adventures!</Text></View>
      <Pressable style={styles.langButton} onPress={()=>setScreen("language")}><Text style={styles.langText}>{lang.toUpperCase()} ▾</Text></Pressable>
    </View>
  );

  const home=()=>(
    <>
      <LinearGradient colors={["#A6E6C5","#D7F6D5","#FFF1C8"]} style={styles.hero}>
        <Text style={styles.heroSmall}>{t.hello}</Text>
        <Text style={styles.heroTitle}>{t.home}</Text>
        <Text style={styles.heroAnimals}>🦁 🐘 🐵 🐼 🐰</Text>
        <Text style={styles.heroSub}>Tap • Listen • Learn • Play</Text>
      </LinearGradient>
      {title(t.animals)}
      <View style={styles.animalGrid}>{ANIMALS.map(a=>(
        <Pressable key={a.id} onPress={()=>chooseAnimal(a)} style={styles.animalCard}>
          <LinearGradient colors={a.color} style={styles.animalBubble}><Text style={styles.animalEmoji}>{a.emoji}</Text></LinearGradient>
          <Text style={styles.animalName}>{a.name}</Text><Text style={styles.animalKind}>{a.kind}</Text>
        </Pressable>
      ))}</View>
      {title("Explore & Learn")}
      <View style={styles.tileGrid}>
        {tile("📖",t.stories,()=>setScreen("stories"),["#FAD4E5","#F8BBD0"])}
        {tile("🎨",t.learn,()=>setScreen("learn"),["#D7E9FF","#B8D7FF"])}
        {tile("🧩",t.games,()=>setScreen("games"),["#E7D9FF","#D0B9FF"])}
        {tile("🌙",t.bed,()=>setScreen("bedtime"),["#D8D7FF","#BFC8FF"])}
      </View>
      <Pressable style={styles.parentLink} onPress={()=>setScreen("parent")}><Text style={styles.parentText}>🔒 {t.parent}</Text></Pressable>
    </>
  );

  const animalScreen=()=>(
    <View style={styles.centerScreen}>
      <Text style={styles.bigAnimal}>{selected.emoji}</Text>
      <Text style={styles.characterName}>{selected.name}</Text>
      <Text style={styles.speechBubble}>{animalLine(selected)}</Text>
      <Pressable onPress={()=>say(animalLine(selected))} style={styles.primaryButton}><Text style={styles.primaryText}>🔊 Listen Again</Text></Pressable>
      <Pressable onPress={()=>setShowFact(!showFact)} style={styles.secondaryButton}><Text style={styles.secondaryText}>✨ {t.fact}</Text></Pressable>
      {showFact&&<Text style={styles.factText}>{selected.fact}</Text>}
      <Text style={styles.hint}>{t.speak}</Text>
      <View style={styles.animalGrid}>{ANIMALS.filter(a=>a.id!==selected.id).map(a=><Pressable key={a.id} onPress={()=>chooseAnimal(a)} style={styles.miniAnimal}><Text style={{fontSize:34}}>{a.emoji}</Text><Text style={styles.miniName}>{a.name}</Text></Pressable>)}</View>
    </View>
  );

  const stories=()=>(
    <View style={styles.panel}>
      {title(t.stories)}
      <Text style={styles.storyArt}>🦁 🐘 🐵 🐦</Text>
      <Text style={styles.characterName}>{t.storyTitle}</Text>
      <Text style={styles.storyText}>{t.story}</Text>
      <Pressable style={styles.primaryButton} onPress={()=>say(t.story)}><Text style={styles.primaryText}>🔊 Play Story</Text></Pressable>
      <Text style={styles.smallNote}>A gentle story about kindness and helping friends.</Text>
    </View>
  );

  const learn=()=>(
    <View style={styles.panel}>
      {title(t.learn)}
      <View style={styles.tileGrid}>
        {tile("🔤",t.abc,()=>say("A is for Apple. B is for Ball. C is for Cat."),["#D7E9FF","#B8D7FF"])}
        {tile("🔢",t.numbers,()=>say("One, two, three, four, five!"),["#FCE0B8","#F8C98B"])}
        {tile("🎨",t.colors,()=>say("Red, blue, yellow, green, purple!"),["#F6D6F0","#E9BCE0"])}
        {tile("🐾",t.sound,()=>say("Lion roars. Elephant trumpets. Monkey chatters. Rabbit squeaks."),["#D9F0D4","#BCE4B4"])}
      </View>
      <Text style={styles.storyText}>Learn with pictures, friendly voices and simple activities.</Text>
    </View>
  );

  const games=()=>(
    <View style={styles.panel}>
      {title(t.games)}
      <Text style={styles.gameQuestion}>{t.question}</Text>
      <View style={styles.answerRow}>
        <Pressable style={styles.answer} onPress={()=>Alert.alert("Try again!","Have another guess.")}><Text style={styles.answerEmoji}>🦁</Text><Text>Lion</Text></Pressable>
        <Pressable style={styles.answer} onPress={()=>{setScore(score+1);Alert.alert(t.correct,"⭐ +1");}}><Text style={styles.answerEmoji}>🐘</Text><Text>Elephant</Text></Pressable>
      </View>
      <Text style={styles.score}>⭐ {score}</Text>
      <Text style={styles.smallNote}>A simple animal quiz. More puzzles can be added in future updates.</Text>
    </View>
  );

  const bedtime=()=>(
    <View style={[styles.panel,{backgroundColor:"#25315E"}]}>
      <Text style={{fontSize:62,textAlign:"center"}}>🌙 ⭐ 🐼</Text>
      <Text style={[styles.sectionTitle,{color:"#FFF"}]}>{t.bed}</Text>
      <Text style={[styles.storyText,{color:"#F4EFD8"}]}>Take a slow breath, get cozy, and listen to a gentle story.</Text>
      <Pressable style={styles.primaryButton} onPress={()=>say(t.story)}><Text style={styles.primaryText}>🌟 Play Bedtime Story</Text></Pressable>
    </View>
  );

  const language=()=>(
    <View style={styles.panel}>
      {title(t.language)}
      {LANGUAGES.map(l=><Pressable key={l.code} style={styles.languageRow} onPress={()=>{setLang(l.code);setScreen("home");}}>
        <Text style={styles.languageName}>{l.name}</Text><Text>{lang===l.code?"✓":"›"}</Text>
      </Pressable>)}
      <Text style={styles.smallNote}>Voice availability depends on languages installed on this device.</Text>
    </View>
  );

  const parent=()=>(
    <View style={styles.panel}>
      {title(t.parent)}
      <Text style={styles.storyText}>{t.parentInfo}</Text>
      <Text style={styles.fieldLabel}>Child age group</Text>
      <View style={styles.answerRow}>
        {["2–5","6–10"].map(v=><Pressable key={v} onPress={()=>setAge(v)} style={[styles.ageButton,age===v&&styles.ageSelected]}><Text style={styles.ageText}>{v} years</Text></Pressable>)}
      </View>
      <Text style={styles.smallNote}>This first version does not create child accounts, collect voice recordings, or include chat, location tracking, or child-targeted ads.</Text>
      <Text style={styles.smallNote}>Parent controls and privacy disclosures must be reviewed before any public release.</Text>
    </View>
  );

  let body=home();
  if(screen==="animal") body=animalScreen();
  if(screen==="stories") body=stories();
  if(screen==="learn") body=learn();
  if(screen==="games") body=games();
  if(screen==="bedtime") body=bedtime();
  if(screen==="language") body=language();
  if(screen==="parent") body=parent();

  return <SafeAreaView style={styles.safe}>
    <StatusBar style="dark"/>
    {header()}
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {body}
      {screen!=="home"&&<Pressable onPress={()=>setScreen("home")} style={styles.backButton}><Text style={styles.backText}>← {t.back}</Text></Pressable>}
      <Text style={styles.footer}>Made with love for curious little minds 💛</Text>
    </ScrollView>
  </SafeAreaView>;
}

const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:"#FFF9ED"},
  header:{height:72,flexDirection:"row",alignItems:"center",paddingHorizontal:16,backgroundColor:"#FFF9ED",borderBottomWidth:1,borderColor:"#F1E5CE"},
  logo:{width:44,height:44,borderRadius:15,backgroundColor:"#FFE4A8",alignItems:"center",justifyContent:"center",marginRight:10},
  brand:{fontSize:18,fontWeight:"900",color:"#344B3C",letterSpacing:1.2},
  tag:{fontSize:10,color:"#7B887C",marginTop:2},
  langButton:{backgroundColor:"#E5F2E5",paddingHorizontal:12,paddingVertical:9,borderRadius:15},
  langText:{fontSize:11,fontWeight:"800",color:"#365B43"},
  content:{padding:16,paddingBottom:30},
  hero:{borderRadius:27,padding:20,alignItems:"center",marginBottom:22,minHeight:180,justifyContent:"center"},
  heroSmall:{fontSize:15,fontWeight:"700",color:"#365B43"},
  heroTitle:{fontSize:24,fontWeight:"900",color:"#254A37",textAlign:"center",marginTop:5},
  heroAnimals:{fontSize:42,marginTop:8},
  heroSub:{fontSize:12,color:"#496A50",fontWeight:"700",marginTop:4},
  sectionTitle:{fontSize:21,fontWeight:"900",color:"#344B3C",marginBottom:13},
  animalGrid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between",marginBottom:20},
  animalCard:{width:"31.5%",backgroundColor:"#FFFFFF",borderRadius:20,alignItems:"center",paddingVertical:12,marginBottom:10,elevation:2,shadowColor:"#A58A5C",shadowOpacity:.10,shadowRadius:5},
  animalBubble:{width:76,height:76,borderRadius:27,alignItems:"center",justifyContent:"center"},
  animalEmoji:{fontSize:47},
  animalName:{fontSize:14,fontWeight:"900",color:"#3E5142",marginTop:6},
  animalKind:{fontSize:10,color:"#829084"},
  tileGrid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},
  tile:{width:"48.5%",marginBottom:12,borderRadius:20,overflow:"hidden"},
  tileGradient:{minHeight:112,alignItems:"center",justifyContent:"center",padding:12},
  tileEmoji:{fontSize:35,marginBottom:5},
  tileText:{fontSize:13,fontWeight:"900",color:"#3B4D40",textAlign:"center"},
  parentLink:{alignSelf:"center",padding:12,marginTop:4},
  parentText:{fontSize:12,color:"#68796C",fontWeight:"700"},
  centerScreen:{alignItems:"center",paddingTop:10},
  bigAnimal:{fontSize:112,marginVertical:8},
  characterName:{fontSize:26,fontWeight:"900",color:"#344B3C",textAlign:"center",marginBottom:10},
  speechBubble:{backgroundColor:"#FFFFFF",padding:18,borderRadius:22,fontSize:16,color:"#3B5142",textAlign:"center",lineHeight:25,overflow:"hidden",marginBottom:15},
  primaryButton:{backgroundColor:"#4F9C68",paddingVertical:14,paddingHorizontal:24,borderRadius:18,alignItems:"center",marginVertical:7,minWidth:190},
  primaryText:{fontSize:15,fontWeight:"900",color:"#FFFFFF"},
  secondaryButton:{backgroundColor:"#FCE5A9",paddingVertical:12,paddingHorizontal:20,borderRadius:16,marginVertical:5},
  secondaryText:{fontWeight:"900",color:"#6C5425"},
  factText:{backgroundColor:"#E5F3DF",padding:12,borderRadius:14,color:"#3D6946",textAlign:"center",marginVertical:7},
  hint:{color:"#89958A",fontSize:12,marginVertical:10},
  miniAnimal:{width:"18%",alignItems:"center",backgroundColor:"#FFF",padding:5,borderRadius:13,marginBottom:7},
  miniName:{fontSize:10,fontWeight:"700",color:"#536356"},
  panel:{backgroundColor:"#FFFFFF",padding:18,borderRadius:24,marginTop:4,elevation:2},
  storyArt:{fontSize:54,textAlign:"center",marginVertical:12},
  storyText:{fontSize:16,lineHeight:27,color:"#536356",marginVertical:10},
  smallNote:{fontSize:11,lineHeight:17,color:"#8A968C",marginTop:10},
  gameQuestion:{fontSize:19,fontWeight:"800",color:"#344B3C",textAlign:"center",marginVertical:20},
  answerRow:{flexDirection:"row",justifyContent:"space-around",gap:12},
  answer:{flex:1,backgroundColor:"#F4F7EA",padding:18,borderRadius:18,alignItems:"center"},
  answerEmoji:{fontSize:42,marginBottom:5},
  score:{fontSize:24,fontWeight:"900",textAlign:"center",color:"#E5A52B",marginTop:18},
  languageRow:{paddingVertical:14,borderBottomWidth:1,borderColor:"#EEF0E8",flexDirection:"row",justifyContent:"space-between"},
  languageName:{fontSize:16,fontWeight:"700",color:"#465849"},
  fieldLabel:{fontWeight:"800",color:"#455749",marginTop:18,marginBottom:10},
  ageButton:{padding:13,borderRadius:14,backgroundColor:"#F2F4EA",flex:1,alignItems:"center"},
  ageSelected:{backgroundColor:"#CFE9D0"},
  ageText:{fontWeight:"800",color:"#3E6146"},
  backButton:{alignSelf:"center",backgroundColor:"#E9F2E6",paddingHorizontal:22,paddingVertical:11,borderRadius:16,marginTop:20},
  backText:{fontWeight:"900",color:"#41664A"},
  footer:{fontSize:10,color:"#A0A99F",textAlign:"center",marginTop:20}
});
