// AI-assisted: see AI-ATTRIBUTION.md
import { UserDto } from "tweeter-shared";
import { FillUserTableDao } from "./FillUserTableDao";
import { FillFollowTableDao } from "./FillFollowTableDao";

const FOLLOWER_COUNT = 10000;
const BATCH_SIZE = 200;
const PASSWORD = "password";
const IMAGE_URL =
  "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png";

async function main(): Promise<void> {
  const startTime = Date.now();
  const fillUserTableDao = new FillUserTableDao();
  const fillFollowTableDao = new FillFollowTableDao();
  const targetUser: UserDto = {
    firstName: "Daisy",
    lastName: "Duck",
    alias: "@daisy",
    imageUrl: IMAGE_URL,
  };

  await fillUserTableDao.createUsers([targetUser], PASSWORD);
  console.log(`Created target user ${targetUser.alias}`);

  const followers: UserDto[] = Array.from(
    { length: FOLLOWER_COUNT },
    (_, index) => {
      const i = index + 1;
      return {
        firstName: "Follower",
        lastName: String(i),
        alias: `@follower${i}`,
        imageUrl: IMAGE_URL,
      };
    },
  );

  for (let offset = 0; offset < followers.length; offset += BATCH_SIZE) {
    const batch = followers.slice(offset, offset + BATCH_SIZE);
    await fillUserTableDao.createUsers(batch, PASSWORD);
    const completed = offset + batch.length;
    if (completed % 1000 === 0) {
      console.log(`Created ${completed}/${FOLLOWER_COUNT} follower users`);
    }
  }

  for (let offset = 0; offset < followers.length; offset += BATCH_SIZE) {
    const batch = followers.slice(offset, offset + BATCH_SIZE);
    await fillFollowTableDao.createFollows(
      targetUser.alias,
      batch.map((follower) => follower.alias),
    );
    const completed = offset + batch.length;
    if (completed % 1000 === 0) {
      console.log(`Created ${completed}/${FOLLOWER_COUNT} follow relationships`);
    }
  }

  await fillUserTableDao.increaseFollowersCount(targetUser.alias, FOLLOWER_COUNT);
  console.log(
    `Batch load completed in ${((Date.now() - startTime) / 1000).toFixed(2)} seconds`,
  );
}

main().catch((error: unknown) => {
  console.error(
    JSON.stringify({
      error: error instanceof Error ? error.message : String(error),
    }),
  );
  process.exit(1);
});