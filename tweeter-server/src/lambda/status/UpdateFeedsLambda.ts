// AI-assisted: see AI-ATTRIBUTION.md
import { UpdateFeedMessage } from "../../model/dao/QueueDAO";
import { DynamoDAOFactory } from "../../model/dao/dynamo/DynamoDAOFactory";

export const handler = async (
  event: { Records: { body: string }[] },
): Promise<void> => {
  const factory = new DynamoDAOFactory();
  const statusDAO = factory.getStatusDAO();

  for (const record of event.Records) {
    const startTimeMillis = Date.now();
    const message: UpdateFeedMessage = JSON.parse(record.body);
    await statusDAO.putFeedBatch(message.followerAliases, message.status);

    const elapsedTime = Date.now() - startTimeMillis;
    if (elapsedTime < 1000) {
      await new Promise<void>((resolve) => setTimeout(resolve, 1000 - elapsedTime));
    }
  }
};