// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";

export interface UpdateFeedMessage {
  followerAliases: string[];
  status: StatusDto;
}

export interface QueueDAO {
  sendPostStatusMessage(status: StatusDto): Promise<void>;
  sendUpdateFeedMessages(messages: UpdateFeedMessage[]): Promise<void>;
}