import { Difficulty, Story } from "@shared/types/TypingGame.js";

/** Used for any difficulty where an admin hasn't written their own stories. All of them are made up. */
export const DEFAULT_STORIES: Record<Difficulty, Story[]> = {
  easy: [
    {
      title: "Octopus opens jar, eats lunch",
      text: "An octopus at the city zoo can open a jar all by herself. Her name is Dot. She has eight arms and a very big plan. Each day the staff put a crab in a jar and close the lid. Dot looks at it. She turns it. She holds on with six arms and twists with two. Then the lid pops off and lunch is ready. The staff say it took her ten days to learn. Now it takes her less than one minute. Last week she got out of her tank and opened a jar of jam that was not hers. The cook was not happy. Dot was very happy.",
    },
    {
      title: "Goat joins the school band",
      text: "A goat walked into band class on Monday and did not want to go home. The kids gave him a drum. He hit it with his head. It was loud, but it was right on the beat. The class gave a big cheer. Now the goat has a red hat and a spot in the front row. He comes to class each day at ten. He does not like the flute. He ate one last week. The band will play in the park on Sunday. Bring a chair and a snack, but keep the snack in your bag.",
    },
    {
      title: "Lost sock found on the moon",
      text: "A girl in our town lost a blue sock last spring. She looked under the bed. She looked in the car. She even looked in the fish tank. This week a moon robot sent back a photo. There on a gray rock sat one blue sock. How did it get there? No one can say. The girl thinks the wash spins too fast. Her dad thinks the dog did it. The dog will not talk to us. The robot will bring the sock home in June. The girl still has the other one, and she says she will wait.",
    },
    {
      title: "Snail wins the big race",
      text: "The big race was set for noon. There was a fox, a hen, a pig, and one small snail. The fox ran the wrong way. The hen stopped to chat. The pig saw some mud and that was that. The snail did not stop. He did not look back. He went on and on, past the shop and past the pond. The sun went down and the moon came up. At last he slid over the line. Only one man was still there to clap. The snail won a gold cup. It is much too big for him, so now he lives in it.",
    },
  ],
  medium: [
    {
      title: "Town clock runs backward for a week",
      text: "The clock above the town hall has been running backward since Monday, and nobody seems to be in a hurry to fix it. Shop owners say customers now arrive early for everything. One baker sold all his bread before he had finished baking it. Children at the school next door asked if they could be younger by Friday. The clock keeper, who has looked after it for thirty years, blames a family of pigeons living behind the number four. He has asked them politely to leave, but they told him to come back yesterday.",
    },
    {
      title: "Library book returned after ninety years",
      text: "A library book came home on Tuesday, and it was only ninety years late. A gardener found it inside an old piano that she was turning into a flower bed. The book is called How to Remember Things. The librarian laughed so hard that she had to sit down. The late fee would have been enough to buy a small boat, but the library decided to forgive it. Visitors can see the book in a glass case near the front door. Somebody has already asked to borrow it, and they promise to bring it back soon.",
    },
    {
      title: "Penguins vote for a warmer pool",
      text: "The penguins at the harbor aquarium held a vote this week, and the result surprised everyone. They would like the pool to be warmer. Keepers noticed that the birds kept standing in a long line beside the heater. When a second heater arrived, half of them moved over to it straight away. One penguin, named Biscuit, stayed in the cold water and splashed the others. The keepers have now made a warm end and a cold end. Biscuit has the cold end all to himself, and he seems delighted with it.",
    },
    {
      title: "Robot chef makes one perfect pancake",
      text: "Students at the science club have built a robot that cooks breakfast. It took them a whole winter, two broken whisks, and a great deal of batter. On Saturday morning the robot made one perfect pancake while the crowd held its breath. Then it threw the second pancake onto the ceiling. The third landed on a teacher, who said it was delicious. The club believes the robot is simply too excited. They plan to teach it to stay calm before they let it try an omelet, and they are looking for umbrellas.",
    },
  ],
  hard: [
    {
      title: 'Inventor\'s umbrella "works too well"',
      text: 'At 8:15 on Thursday, inventor Priya Shah opened her newest umbrella; by 8:16, she was on the roof of the library. "It works too well," she admitted, waving to a crowd of 200 people. The umbrella weighs just 340 grams, yet it can lift a person, a backpack, and (as we now know) one surprised dog. Is it safe? "Mostly," said Shah. Version 2.0 will include an off switch, a seat belt, and a small bell. It goes on sale March 3rd for $24.99 - dog not included.',
    },
    {
      title: "Mystery cheese weighs 1,250 pounds",
      text: 'Who left a 1,250-pound cheese outside the post office? That\'s the question everyone in Millbrook is asking. It arrived between 2:00 and 4:30 a.m. on Sunday, with a note that read: "Sorry, wrong address!" Postmaster Leo Grant measured it twice: 6 feet wide, 3 feet tall, and 100% cheddar. "We can\'t return it," he sighed. "It needs 1,875 stamps." Neighbors have offered crackers (about 40 boxes so far); the mice, meanwhile, have offered no comment at all.',
    },
    {
      title: "Class hamster elected mayor, 312 to 9",
      text: "In a result that stunned experts, Professor Nibbles - a 5-ounce hamster from Room 12 - was elected mayor on Tuesday, 312 votes to 9. His plan was simple: more seeds, longer naps, and a wheel in every park. \"He's a great listener,\" said campaign manager Zoe Park, age 10. His rival, Mr. Dunn, wasn't bitter; he'd voted for the hamster, too. The new mayor's first speech lasted 0 minutes. His second is planned for 7:30 p.m. on Friday, unless he's asleep (he will be).",
    },
    {
      title: "Train arrives early; passengers confused",
      text: 'The 9:42 train to Ashford pulled in at 9:37 on Wednesday - a full 5 minutes early - and nobody knew what to do. "I\'ve waited here for 11 years," said Omar Reyes, "and I\'ve never seen this." Some passengers checked their watches; others checked the calendar. Driver June O\'Neill explained: "There weren\'t any cows on the track today." Normally there are 14. The cows, it turns out, had taken the 8:05 bus. The railway has apologized, and it promises that Thursday\'s train will be late.',
    },
  ],
};
