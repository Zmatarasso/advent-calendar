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
 * Some days share a helper function so one edit covers every door that uses it.
 * The inventory of what sits behind each door is kept in a private notes file,
 * not in this comment block.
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

  function showDay(day, title, src, alt) {
    return {
      day: day,
      type: "gif",
      title: title,
      src: src,
      alt: alt,
      text: "",
      caption: ""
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
      showDay(1, "The Price Is Right", "assets/g/a1.gif", "A television game-show host in a plaid jacket pointing toward the camera."),
      sunDay(2),
      question(3, "When did you last sing to yourself? To someone else?"),
      shortDay(4),
      spinDay(5),
      showDay(6, "Family Feud", "assets/g/b1.gif", "A television game-show answer board, with a large red X over two of the answers."),
      spinDay(7),
      question(8, "Before making a phone call, do you ever rehearse what you're going to say? Why?"),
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
      showDay(11, "The Price Is Right", "assets/g/a2.gif", "A contestant spinning a large numbered prize wheel on a game-show stage."),
      sunDay(12),
      cantStop(13),
      question(14, "Is there something you've dreamed of doing for a long time? Why haven't you done it?"),
      shortDay(15),
      showDay(16, "Family Feud", "assets/g/b2.gif", "A game-show host reacting with surprise, with contestants smiling behind him."),
      spinDay(17),
      shortDay(18),
      question(19, "Would you like to be famous? In what way?"),
      sunDay(20),
      showDay(21, "The Price Is Right", "assets/g/a3.gif", "A chip bouncing down a brightly colored pegged game board."),
      cantStop(22),
      shortDay(23),
      question(24, "For what in your life do you feel most grateful?"),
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
