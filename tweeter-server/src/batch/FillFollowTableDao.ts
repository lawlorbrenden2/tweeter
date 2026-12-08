// AI-assisted: see AI-ATTRIBUTION.md
import {
  BatchWriteCommand,
  BatchWriteCommandInput,
  BatchWriteCommandOutput,
} from "@aws-sdk/lib-dynamodb";
import { dynamoClient } from "../model/dao/dynamo/DynamoClient";

export class FillFollowTableDao {
  private readonly tableName = "follows";

  async createFollows(
    followeeAlias: string,
    followerAliasList: string[],
  ): Promise<void> {
    for (let offset = 0; offset < followerAliasList.length; offset += 25) {
      let requestItems: BatchWriteCommandInput["RequestItems"] = {
        [this.tableName]: followerAliasList
          .slice(offset, offset + 25)
          .map((followerAlias) => ({
            PutRequest: {
              Item: {
                follower_handle: followerAlias,
                followee_handle: followeeAlias,
              },
            },
          })),
      };

      for (let attempt = 0; ; attempt++) {
        const result: BatchWriteCommandOutput = await dynamoClient.send(
          new BatchWriteCommand({ RequestItems: requestItems }),
        );

        if (!result.UnprocessedItems?.[this.tableName]?.length) {
          break;
        }

        if (attempt >= 5) {
          throw new Error("Follow batch write has unprocessed items after 5 retries");
        }

        requestItems = result.UnprocessedItems;
        await new Promise<void>((resolve) =>
          setTimeout(resolve, 100 * 2 ** attempt),
        );
      }
    }
  }
}