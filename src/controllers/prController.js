import PullRequest from "../models/PullRequest.js";

const buildFilters = (baseFilters, filters) => {
  const query = { ...baseFilters };

  if (filters.status) query.status = filters.status;
  if (filters.featureId) query.featureId = filters.featureId;
  if (filters.repo) query.repo = filters.repo;
  if (filters.label) query.labels = filters.label;
  if (filters.priority) query.priority = filters.priority;
  if (filters.environment) query.environment = filters.environment;

  return query;
};

const paginate = ({ page = 1, limit = 10 }) => {
  const pageNumber = Number(page) || 1;
  const limitNumber = Number(limit) || 10;
  const skip = (pageNumber - 1) * limitNumber;

  return { skip, limit: limitNumber, page: pageNumber };
};

export const githubWebhook = async (req, res) => {
  try {
    const { pull_request: pullRequest, repository } = req.body;
    if (!pullRequest) {
      return res.status(400).json({ message: "No PR data" });
    }

    const createdAt = pullRequest.created_at ? new Date(pullRequest.created_at) : new Date();
    const updatedAt = pullRequest.updated_at ? new Date(pullRequest.updated_at) : new Date();
    const ageDays = Math.max(0, Math.round((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24)));

    const doc = {
      featureId: pullRequest.title?.match(/APP-\d+/)?.[0] || "",
      repo: repository?.name || pullRequest.base?.repo?.name || "",
      title: pullRequest.title,
      description: pullRequest.body,
      author: {
        id: pullRequest.user?.id,
        name: pullRequest.user?.login,
        email: pullRequest.user?.email || "",
      },
      reviewers:
        pullRequest.requested_reviewers?.map((reviewer) => ({
          id: reviewer.id,
          name: reviewer.login,
          email: reviewer.email || "",
        })) || [],
      labels: pullRequest.labels?.map((label) => label.name) || [],
      status: pullRequest.state,
      priority: (() => {
        const priorityLabel = pullRequest.labels?.find((label) => /^P\d$/i.test(label.name))?.name;
        return priorityLabel ? priorityLabel.toUpperCase() : "P2";
      })(),
      environment: (() => {
        const envLabel = pullRequest.labels?.find((label) => /(QA|PROD|STAGE)/i.test(label.name))?.name;
        return envLabel ? envLabel.toUpperCase() : "QA";
      })(),
      progress: pullRequest.draft ? 10 : 50,
      ageDays,
      createdAt,
      updatedAt,
    };

    await PullRequest.findOneAndUpdate({ title: doc.title }, doc, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Webhook error", error);
    return res.status(500).json({ message: "Webhook error" });
  }
};

export const getMyRaised = async (req, res) => {
  try {
    const { page, limit, ...filters } = req.query;
    const query = buildFilters({ "author.email": req.user.emailId }, filters);
    const { skip, limit: limitNumber, page: pageNumber } = paginate({ page, limit });

    const [prs, count] = await Promise.all([
      PullRequest.find(query).sort({ updatedAt: -1 }).skip(skip).limit(limitNumber).lean(),
      PullRequest.countDocuments(query),
    ]);

    return res.json({ total: count, page: pageNumber, data: prs });
  } catch (error) {
    console.error("getMyRaised error", error);
    return res.status(500).json({ message: "Failed to fetch PRs" });
  }
};

export const getMyReviews = async (req, res) => {
  try {
    const { page, limit, ...filters } = req.query;
    const query = buildFilters({ "reviewers.email": req.user.emailId }, filters);
    const { skip, limit: limitNumber, page: pageNumber } = paginate({ page, limit });

    const [prs, count] = await Promise.all([
      PullRequest.find(query).sort({ updatedAt: -1 }).skip(skip).limit(limitNumber).lean(),
      PullRequest.countDocuments(query),
    ]);

    return res.json({ total: count, page: pageNumber, data: prs });
  } catch (error) {
    console.error("getMyReviews error", error);
    return res.status(500).json({ message: "Failed to fetch PRs" });
  }
};

export const filterPullRequests = async (req, res) => {
  try {
    const { page, limit, reviewerEmail, authorEmail, ...filters } = req.query;
    const baseFilters = {};
    if (reviewerEmail) baseFilters["reviewers.email"] = reviewerEmail;
    if (authorEmail) baseFilters["author.email"] = authorEmail;

    const query = buildFilters(baseFilters, filters);
    const { skip, limit: limitNumber, page: pageNumber } = paginate({ page, limit });

    const [prs, count] = await Promise.all([
      PullRequest.find(query).sort({ updatedAt: -1 }).skip(skip).limit(limitNumber).lean(),
      PullRequest.countDocuments(query),
    ]);

    return res.json({ total: count, page: pageNumber, data: prs });
  } catch (error) {
    console.error("filterPullRequests error", error);
    return res.status(500).json({ message: "Failed to filter PRs" });
  }
};
