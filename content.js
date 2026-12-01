/* The birch calendar — edit this file, then bump ADVENT_VERSION in index.html.
 * The saved cookie stores only opened day numbers, never these words or paths.
 *
 * year          The December these doors belong to. A door opens on or after
 *               its date in the visitor's own time zone.
 * day           1–25
 * type          "image" | "gif" | "text" | "mixed" | "youtube"
 * src           Path to a picture or GIF in this project (image, gif, mixed).
 * text          Words behind the door.
 * title         Short heading.
 * caption       A line under the content. Leave "" to hide it.
 * alt           Describe the picture for someone who cannot see it.
 * url           For a mixed door, the button link. For youtube, a link or id.
 * linkLabel     Button label, when url is a link you want shown.
 * presentation  How it should look: "tag", "sun", "wheel", "gems", or omit.
 *
 * YouTube: paste any of these into url, or leave "" for "Short coming soon".
 *   https://www.youtube.com/shorts/VIDEO_ID
 *   https://youtu.be/VIDEO_ID
 *   https://www.youtube.com/watch?v=VIDEO_ID
 *   VIDEO_ID
 * Nothing is loaded from YouTube until a visitor presses Play.
 *
 * Days that share one picture on purpose:
 *   The Price Is Right  → assets/gifs/price-is-right.gif   (1, 11, 21)
 *   Family Feud         → assets/gifs/family-feud.gif      (6, 16)
 *   Good morning        → assets/images/good-morning.svg   (2, 12, 20)
 *   Can't Stop          → assets/images/cant-stop.svg      (13, 22)
 *   Spin that wheel     → the same words and wheel         (5, 7, 17)
 *
 * Day index
 *  1 gif      The Price Is Right
 *  2 image    Good morning sun
 *  3 text     Conversation starter
 *  4 youtube  Short coming soon
 *  5 text     Spin that wheel
 *  6 gif      Family Feud
 *  7 text     Spin that wheel
 *  8 text     Conversation starter
 *  9 youtube  Short coming soon
 * 10 mixed    Gems — Everything
 * 11 gif      The Price Is Right
 * 12 image    Good morning sun
 * 13 mixed    Can't Stop
 * 14 text     Conversation starter
 * 15 youtube  Short coming soon
 * 16 gif      Family Feud
 * 17 text     Spin that wheel
 * 18 youtube  Short coming soon
 * 19 text     Conversation starter
 * 20 image    Good morning sun
 * 21 gif      The Price Is Right
 * 22 mixed    Can't Stop
 * 23 youtube  Short coming soon
 * 24 text     Conversation starter
 * 25 image    Finale — GOOD MORNING. HE IS BORN
 */
(function () {
  var promptNote = "From the 36 Questions (Aron, Melinat, Aron, Vallone and Bator, 1997) — a friendly one.";

  function spinDay(day) {
    return {
      day: day,
      type: "text",
      presentation: "wheel",
      title: "Spin that wheel",
      text: "Spin that wheel",
      src: "assets/images/prize-wheel.svg",
      alt: "",
      caption: ""
    };
  }

  function sunDay(day) {
    return {
      day: day,
      type: "image",
      presentation: "sun",
      title: "Good morning",
      text: "GOOD MORNING",
      src: "assets/images/good-morning.svg",
      alt: "A smiling yellow sun with rosy cheeks, long rays, and a ribbon that says GOOD MORNING.",
      caption: ""
    };
  }

  function showDay(day, show) {
    var price = show === "price";
    return {
      day: day,
      type: "gif",
      title: price ? "The Price Is Right" : "Family Feud",
      src: price ? "assets/gifs/price-is-right.gif" : "assets/gifs/family-feud.gif",
      alt: price
        ? "Placeholder animation that says The Price Is Right. A real show GIF has not been added yet."
        : "Placeholder animation that says Family Feud. A real show GIF has not been added yet.",
      text: "",
      caption: price
        ? "TODO: replace assets/gifs/price-is-right.gif with a show clip."
        : "TODO: replace assets/gifs/family-feud.gif with a show clip."
    };
  }

  function shortDay(day) {
    return {
      day: day,
      type: "youtube",
      url: "",
      title: "Short coming soon",
      text: "",
      caption: "A short video lands here soon.",
      alt: ""
    };
  }

  function cantStop(day) {
    return {
      day: day,
      type: "mixed",
      title: "Can't Stop",
      text: "Roll four dice, pair them into two sums, and climb the columns from 2 to 12. Stop before the bust — three finished columns wins.",
      src: "assets/images/cant-stop.svg",
      alt: "An illustrated Can't Stop board. Columns numbered 2 through 12 make a mountain, tallest at 7, with four dice below.",
      caption: "Sid Sackson's push-your-luck game.",
      url: "https://en.boardgamearena.com/gamepanel?game=cantstop",
      linkLabel: "Play on Board Game Arena"
    };
  }

  function question(day, text) {
    return {
      day: day,
      type: "text",
      presentation: "tag",
      title: "Conversation starter",
      text: text,
      src: "",
      alt: "",
      caption: promptNote
    };
  }

  window.ADVENT = {
    year: 2026,
    title: "The birch calendar",
    lede: "Twenty-five little doors on birch bark, from the first of December through Christmas. Open the one for today. It stays open on this device.",
    days: [
      showDay(1, "price"),
      sunDay(2),
      question(3, "Given the choice of anyone in the world, whom would you want as a dinner guest?"),
      shortDay(4),
      spinDay(5),
      showDay(6, "feud"),
      spinDay(7),
      question(8, "What would constitute a perfect day for you?"),
      shortDay(9),
      {
        day: 10,
        type: "mixed",
        presentation: "gems",
        title: "Everything",
        text: "Everything",
        src: "assets/images/gems.svg",
        alt: "A sparkling pile of gems in different cuts and colors: ruby, emerald, sapphire, amethyst, citrine, and diamond, resting on a green cushion.",
        caption: ""
      },
      showDay(11, "price"),
      sunDay(12),
      cantStop(13),
      question(14, "What is your most treasured memory?"),
      shortDay(15),
      showDay(16, "feud"),
      spinDay(17),
      shortDay(18),
      question(19, "If you could wake up tomorrow having gained any one quality or ability, what would it be?"),
      sunDay(20),
      showDay(21, "price"),
      cantStop(22),
      shortDay(23),
      question(24, "What is the greatest accomplishment of your life?"),
      {
        day: 25,
        type: "image",
        presentation: "born",
        title: "GOOD MORNING. HE IS BORN",
        text: "GOOD MORNING. HE IS BORN",
        src: "assets/images/he-is-born.svg",
        alt: "A radiant sunrise with the same smiling sun as the good-morning doors, a star of Bethlehem above it, and pine at the corners.",
        caption: ""
      }
    ]
  };
})();
