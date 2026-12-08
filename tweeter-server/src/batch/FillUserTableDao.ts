// AI-assisted: see AI-ATTRIBUTION.md
import {
  BatchWriteCommand,
  BatchWriteCommandInput,
  BatchWriteCommandOutput,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import * as bcrypt from "bcryptjs";
import { UserDto } from "tweeter-shared";
import { dynamoClient } from "../model/dao/dynamo/DynamoClient";

export class FillUserTableDao {
  private readonly tableName = "users";

  async createUsers(userList: UserDto[], password: string): Promise<void> {
    const passwordHash = await bcrypt.hash(password, 10);

    for (let offset = 0; offset < userList.length; offset += 25) {
      let requestItems: BatchWriteCommandInput["RequestItems"] = {
        [this.tableName]: userList.slice(offset, offset + 25).map((user) => ({
          PutRequest: {
            Item: {
              alias: user.alias,
              firstName: user.firstName,
              lastName: user.lastName,
              imageUrl: user.imageUrl,
              passwordHash,
              followerCount: 0,
              followeeCount: 0,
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
          throw new Error("User batch write has unprocessed items after 5 retries");
        }

        requestItems = result.UnprocessedItems;
        await new Promise<void>((resolve) =>
          setTimeout(resolve, 100 * 2 ** attempt),
        );
      }
    }
  }

  async increaseFollowersCount(alias: string, count: number): Promise<void> {
    await dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { alias },
        UpdateExpression:
          "SET followerCount = if_not_exists(followerCount, :zero) + :delta",
        ExpressionAttributeValues: { ":zero": 0, ":delta": count },
      }),
    );
  }
}