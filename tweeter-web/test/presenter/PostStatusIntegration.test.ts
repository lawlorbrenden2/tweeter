// AI-assisted: see AI-ATTRIBUTION.md
import "isomorphic-fetch";
import { anything, instance, mock, verify, when } from "@typestrong/ts-mockito";
import { AuthToken, Status, User } from "tweeter-shared";
import { StatusService } from "../../src/model.service/StatusService";
import { UserService } from "../../src/model.service/UserService";
import {
  PostStatusPresenter,
  PostStatusView,
} from "../../src/presenter/PostStatusPresenter";

describe("PostStatusPresenter live backend integration", () => {
  it("posts a status and returns it as the newest item in the user's story", async () => {
    const [user, authToken] = await new UserService().login(
      "@follower1",
      "password",
    );
    expect(user).toBeInstanceOf(User);
    expect(user.alias).toBe("@follower1");
    expect(authToken).toBeInstanceOf(AuthToken);
    expect(authToken.token).not.toBe("");

    const mockView = mock<PostStatusView>();
    when(mockView.displayInfoMessage("Posting status...", 0)).thenReturn(
      "posting-status-toast",
    );
    const presenter = new PostStatusPresenter(instance(mockView));
    const post = `Integration test status ${Date.now()}`;

    // Keep the presenter's real StatusService and its deployed network calls.
    await presenter.submitPost(authToken, post, user);

    verify(mockView.displayInfoMessage("Status posted!", 2000)).once();
    verify(mockView.displayErrorMessage(anything())).never();
    verify(mockView.setPost("")).once();
    verify(mockView.deleteMessage("posting-status-toast")).once();

    const [statuses] = await new StatusService().getStoryItems(
      authToken,
      user.alias,
      10,
      null,
    );

    expect(statuses.length).toBeGreaterThan(0);
    const newestStatus = statuses[0];
    expect(newestStatus).toBeInstanceOf(Status);
    expect(newestStatus.post).toBe(post);
    expect(newestStatus.user.alias).toBe("@follower1");
    expect(newestStatus.user.dto).toEqual(user.dto);
  }, 20000);
});