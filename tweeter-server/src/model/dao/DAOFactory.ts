// AI-assisted: see AI-ATTRIBUTION.md
import { AuthDAO } from "./AuthDAO";
import { FollowDAO } from "./FollowDAO";
import { ImageDAO } from "./ImageDAO";
import { QueueDAO } from "./QueueDAO";
import { StatusDAO } from "./StatusDAO";
import { UserDAO } from "./UserDAO";

export interface DAOFactory {
  getUserDAO(): UserDAO;
  getAuthDAO(): AuthDAO;
  getFollowDAO(): FollowDAO;
  getStatusDAO(): StatusDAO;
  getImageDAO(): ImageDAO;
  getQueueDAO(): QueueDAO;
}