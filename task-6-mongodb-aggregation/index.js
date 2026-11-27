export const topPublishedTagsPipeline = [
  { $match: { status: "published" } },
  { $unwind: "$tags" },
  { $group: { _id: "$tags", postCount: { $sum: 1 } } },
  { $sort: { postCount: -1, _id: 1 } },
  { $limit: 10 },
  { $project: { _id: 0, tag: "$_id", postCount: 1 } },
];

export const authorsAboveAverageLikeViewRatioPipeline = [
  {
    $match: {
      status: "published",
      views: { $gt: 0 },
    },
  },
  {
    $addFields: {
      likeViewRatio: { $divide: ["$likes", "$views"] },
    },
  },
  {
    $group: {
      _id: "$authorId",
      averageLikeViewRatio: { $avg: "$likeViewRatio" },
      publishedPostCount: { $sum: 1 },
    },
  },
  { $match: { averageLikeViewRatio: { $gt: 0.05 } } },
  { $sort: { averageLikeViewRatio: -1, _id: 1 } },
  {
    $project: {
      _id: 0,
      authorId: "$_id",
      averageLikeViewRatio: 1,
      publishedPostCount: 1,
    },
  },
];

export const monthlyPublishedViewsPipeline = [
  {
    $match: {
      status: "published",
      $expr: {
        $and: [
          {
            $gte: [
              "$createdAt",
              {
                $dateSubtract: {
                  startDate: { $dateTrunc: { date: "$$NOW", unit: "month" } },
                  unit: "month",
                  amount: 5,
                },
              },
            ],
          },
          { $lte: ["$createdAt", "$$NOW"] },
        ],
      },
    },
  },
  {
    $group: {
      _id: { $dateTrunc: { date: "$createdAt", unit: "month" } },
      totalViews: { $sum: "$views" },
    },
  },
  { $sort: { _id: 1 } },
  {
    $project: {
      _id: 0,
      month: "$_id",
      totalViews: 1,
    },
  },
];
