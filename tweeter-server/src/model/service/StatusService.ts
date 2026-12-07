// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { Service } from "./Service";
import { DAOFactory } from "../dao/DAOFactory";
import { StatusDAO } from "../dao/StatusDAO";
import { QueueDAO } from "../dao/QueueDAO";
import { AuthService } from "./AuthService";

export class StatusService implements Service {
  private readonly statusDAO: StatusDAO;
  private readonly queueDAO: QueueDAO;
  private readonly authService: AuthService;

  constructor(factory: DAOFactory) {
    this.statusDAO = factory.getStatusDAO();
    this.queueDAO = factory.getQueueDAO();
    this.authService = new AuthService(factory.getAuthDAO());
  }

  public async postStatus(token: string, statusDto: StatusDto): Promise<void> {
    const authorAlias = await this.authService.validateToken(token);
    if (statusDto.user.alias !== authorAlias) {
      throw new Error("[unauthorized] Status author does not match auth token");
    }

    await this.statusDAO.putStory(statusDto);

    await this.queueDAO.sendPostStatusMessage(statusDto);
  }

  public async getStoryItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<[StatusDto[], boolean]> {
    await this.authService.validateToken(token);
    return this.statusDAO.getPageOfStory(
      userAlias,
      pageSize,
      lastItem?.timestamp,
    );
  }

  public async getFeedItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<[StatusDto[], boolean]> {
    await this.authService.validateToken(token);
    return this.statusDAO.getPageOfFeed(
      userAlias,
      pageSize,
      lastItem?.timestamp,
    );
  }
}
