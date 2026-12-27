/** Each one with its name, and more words to find it by after a slash. */
const list: Record<string, string> = {
  smileys:
    "😀 Grin/happy smile|😄 Big smile/happy joy|😁 Beaming/teeth happy|😆 Laughing/haha|😅 Relieved laugh/sweat phew|😂 Tears of joy/laugh lol|🤣 Rolling/laugh floor|🙂 Slight smile/ok|🙃 Upside down/silly irony|😉 Wink/joke|😊 Warm smile/blush kind|😇 Halo/angel innocent|🥰 Loved/hearts adore|😍 Heart eyes/love|🤩 Star eyes/wow|😘 Kiss/love|😋 Tasty/yum food|😛 Tongue/silly|😜 Crazy wink/silly joke|🤪 Goofy/crazy|🤗 Hug/thanks|🤭 Giggle/oops|🤫 Quiet/shh secret|🤔 Thinking/hmm|🤨 Doubtful/eyebrow|😐 Neutral/meh|😶 Speechless/silent|😏 Smirk/sly|🙄 Eye roll/bored|😬 Awkward/grimace|😌 Calm/relieved|😴 Asleep/tired sleep|😷 Mask/sick|🤒 Fever/sick ill|🤕 Hurt/bandage|🤢 Queasy/sick|🥵 Hot/heat|🥶 Cold/freeze|🤯 Mind blown/wow|🥳 Party/birthday celebrate|😎 Cool/sunglasses|🤓 Nerd/glasses|😕 Confused/unsure|😟 Worried/sad|😮 Surprised/wow oh|😳 Flushed/embarrassed|🥺 Pleading/please|😢 Crying/sad tear|😭 Sobbing/sad cry|😱 Scream/fear|😤 Determined/huff|😡 Angry/mad|🤬 Swearing/mad|💀 Skull/dead|👻 Ghost/boo|🤖 Robot/bot ai",
  hands:
    "👋 Wave/hello bye|✋ Raised hand/stop high five|👌 Perfect/ok|✌️ Peace/victory|🤞 Fingers crossed/luck|🤙 Call me/hang loose|👈 Point left/|👉 Point right/|👆 Point up/|👇 Point down/|👍 Thumbs up/yes good like|👎 Thumbs down/no bad|✊ Fist/power|👊 Fist bump/punch|👏 Clap/bravo|🙌 Raised hands/hooray|👐 Open hands/|🙏 Folded hands/thanks please pray|✍️ Writing/sign|💪 Muscle/strong|👂 Ear/listen|🙋 Raising a hand/question me|🤷 Shrug/unsure|🤦 Facepalm/oops|🙇 Bow/sorry thanks|👶 Baby/child|🧑 Person/adult|👮 Officer/police",
  nature:
    "🐶 Dog/puppy pet|🐱 Cat/kitten pet|🐭 Mouse/|🐰 Rabbit/bunny|🦊 Fox/|🐻 Bear/|🐼 Panda/|🦁 Lion/|🐮 Cow/|🐷 Pig/|🐸 Frog/|🐵 Monkey/|🐔 Chicken/|🐧 Penguin/|🐦 Bird/|🦉 Owl/night|🦋 Butterfly/|🐝 Bee/honey|🐢 Turtle/slow|🐙 Octopus/|🐟 Fish/|🐬 Dolphin/|🐳 Whale/|🌵 Cactus/desert|🌲 Pine/tree forest|🌳 Tree/|🌴 Palm/beach|🌱 Seedling/grow plant|🍀 Clover/luck|🍂 Leaves/autumn fall|🌷 Tulip/flower|🌹 Rose/flower|🌻 Sunflower/flower|🌙 Moon/night|⭐ Star/|☀️ Sun/weather|⛅ Partly cloudy/weather|🌧️ Rain/weather|⚡ Lightning/fast power|❄️ Snowflake/cold winter|🔥 Fire/hot|🌈 Rainbow/|🌊 Wave of water/sea ocean",
  food:
    "🍎 Apple/fruit|🍌 Banana/fruit|🍇 Grapes/fruit|🍓 Strawberry/fruit|🍉 Watermelon/fruit|🍋 Lemon/fruit|🍑 Peach/fruit|🥑 Avocado/|🍅 Tomato/|🥕 Carrot/|🌽 Corn/|🍞 Bread/|🥐 Croissant/breakfast|🧀 Cheese/|🥚 Egg/|🍳 Cooking/breakfast|🍔 Burger/|🍟 Fries/|🍕 Pizza/|🌮 Taco/|🥗 Salad/|🍜 Noodles/soup|🍣 Sushi/|🍚 Rice/|🍩 Donut/sweet|🍪 Cookie/sweet|🎂 Birthday cake/|🍰 Cake/sweet|🍫 Chocolate/sweet|🍦 Ice cream/sweet|☕ Coffee/hot drink|🍵 Tea/hot drink|🍺 Beer/drink|🍷 Wine/drink|🥂 Cheers/glasses drink|🧂 Salt/",
  places:
    "🚗 Car/|🚕 Taxi/|🚌 Bus/|🚲 Bicycle/bike|🛵 Scooter/|🚆 Train/|✈️ Plane/flight travel|🚀 Rocket/launch ship|🚁 Helicopter/|⛵ Sailboat/|⛴️ Ferry/ship boat|⚓ Anchor/harbor|🏠 House/home|🏢 Office/building|🏥 Hospital/|🏫 School/|🏰 Castle/|🗼 Tower/|🌉 Bridge/night|🏔️ Mountain/snow|🏖️ Beach/holiday|🏝️ Island/|🏕️ Camping/tent|🌍 Earth/world|🗺️ Map/|🧭 Compass/|🚦 Traffic light/|🚧 Construction/work",
  things:
    "🎉 Celebration/party tada|🎈 Balloon/party|🎁 Present/gift|🏆 Trophy/win|🥇 Gold medal/first win|⚽ Football/soccer|🏀 Basketball/|🎾 Tennis/|🎮 Game/play|🎲 Die/game|🎵 Note/music|🎧 Headphones/music|🎸 Guitar/music|🎬 Film/movie|📷 Camera/photo|📱 Phone/|💻 Laptop/computer work|⌚ Watch/time|💡 Idea/light bulb|🔦 Flashlight/|📚 Books/read|📝 Memo/write note|📎 Paperclip/|📌 Pin/|📅 Calendar/date|📈 Going up/chart|📉 Going down/chart|📦 Package/box|✉️ Letter/mail|🔑 Key/|🔒 Lock/safe|🔧 Wrench/tool fix|🔨 Hammer/tool|🧪 Test tube/science|💊 Pill/medicine|💰 Money/|⏰ Alarm/time|🗑️ Trash can/delete|👀 Eyes/look|🧠 Brain/smart",
  signs:
    "❤️ Red heart/love|🧡 Orange heart/love|💛 Yellow heart/love|💚 Green heart/love|💙 Blue heart/love|💜 Purple heart/love|🖤 Black heart/love|🤍 White heart/love|💔 Broken heart/sad|✨ Sparkles/new shine|💯 One hundred/perfect|✅ Done/check yes|☑️ Ticked/check|❌ Cross/no wrong|❗ Exclamation/important|❓ Question/|⚠️ Warning/careful|🚫 Not allowed/no|🔴 Red circle/|🟡 Yellow circle/|🟢 Green circle/|🔵 Blue circle/|⚪ White circle/|⚫ Black circle/|➕ Plus/add|➖ Minus/|♻️ Recycle/|💤 Sleep/zzz|💬 Speech/comment talk|💭 Thought/|🔔 Bell/notify|🔁 Repeat/again|▶️ Play/|⏸️ Pause/|🏁 Finish/flag race",
};

export type Emoji = { emoji: string; name: string; words: string };
export type EmojiGroup = "recent" | "smileys" | "hands" | "nature" | "food" | "places" | "things" | "signs";

/** Read once, on the first use. */
let read: Partial<Record<EmojiGroup, readonly Emoji[]>> | undefined;
export const emojiGroups = () =>
  (read ??= Object.fromEntries(
    Object.entries(list).map(([group, all]) => [
      group,
      all.split("|").map((each) => {
        const space = each.indexOf(" ");
        const [name, more = ""] = each.slice(space + 1).split("/");
        return { emoji: each.slice(0, space), name, words: `${name} ${more}`.toLowerCase() };
      }),
    ]),
  ));
