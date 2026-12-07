// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { UpdateFeedMessage } from "../../model/dao/QueueDAO";
import { DynamoDAOFactory } from "../../model/dao/dynamo/DynamoDAOFactory";

export const handler = async (
  event: { Records: { body: string }[] },
): Promise<void> => {
  const factory = new DynamoDAOFactory();
  const followDAO = factory.getFollowDAO();
  const queueDAO = factory.getQueueDAO();

  for (const record of event.Records) {
    const status: StatusDto = JSON.parse(record.body);
    let lastFollowerAlias: string | undefined;
    let hasMore: boolean;

    do {
      const [followerAliases, moreFollowers] = await followDAO.getPageOfFollowers(
        status.user.alias,
        250,
        lastFollowerAlias,
      );
      hasMore = moreFollowers;

      const messages: UpdateFeedMessage[] = [];
      for (let i = 0; i < followerAliases.length; i += 25) {
        messages.push({
          followerAliases: followerAliases.slice(i, i + 25),
          status,
        });
      }
      await queueDAO.sendUpdateFeedMessages(messages);

      lastFollowerAlias = followerAliases[followerAliases.length - 1];
    } while (hasMore);
  }
};