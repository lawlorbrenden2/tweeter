// AI-assisted: see AI-ATTRIBUTION.md
import {
  SQSClient,
  SendMessageCommand,
  SendMessageBatchCommand,
} from "@aws-sdk/client-sqs";
import { StatusDto } from "tweeter-shared";
import { QueueDAO, UpdateFeedMessage } from "../QueueDAO";

export class SqsQueueDAO implements QueueDAO {
  private readonly postStatusQueueUrl: string;
  private readonly updateFeedQueueUrl: string;
  private readonly client: SQSClient;

  constructor() {
    const postStatusQueueUrl = process.env.POST_STATUS_QUEUE_URL;
    if (!postStatusQueueUrl) {
      throw new Error("POST_STATUS_QUEUE_URL environment variable is required");
    }

    const updateFeedQueueUrl = process.env.UPDATE_FEED_QUEUE_URL;
    if (!updateFeedQueueUrl) {
      throw new Error("UPDATE_FEED_QUEUE_URL environment variable is required");
    }

    this.postStatusQueueUrl = postStatusQueueUrl;
    this.updateFeedQueueUrl = updateFeedQueueUrl;
    this.client = new SQSClient({
      region: process.env.AWS_REGION || "us-east-2",
    });
  }

  async sendPostStatusMessage(status: StatusDto): Promise<void> {
    await this.client.send(
      new SendMessageCommand({
        QueueUrl: this.postStatusQueueUrl,
        MessageBody: JSON.stringify(status),
      }),
    );
  }

  async sendUpdateFeedMessages(messages: UpdateFeedMessage[]): Promise<void> {
    for (let offset = 0; offset < messages.length; offset += 10) {
      const result = await this.client.send(
        new SendMessageBatchCommand({
          QueueUrl: this.updateFeedQueueUrl,
          Entries: messages.slice(offset, offset + 10).map((message, index) => ({
            Id: String(offset + index),
            MessageBody: JSON.stringify(message),
          })),
        }),
      );

      if (result.Failed && result.Failed.length > 0) {
        throw new Error(
          `Failed to send update feed messages: ${JSON.stringify(result.Failed)}`,
        );
      }
    }
  }
}