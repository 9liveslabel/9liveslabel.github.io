# 9lives promotions

Open **Workspace → Promotions**, choose a campaign and select **+ Add video**. Paste a public video link, choose the platform and set **Delivery status** to **Published**. Select **Save video**. Share the existing report link or choose **Generate shareable link**.

## Budget

Everyone with the report link can view the amount paid and the campaign budget in the selected currency. For example, a CAD campaign with a $40 budget and two $5 payments shows **$10 / $40 CAD**. The calculation includes all campaign videos marked **Paid**, even before publication. Refunded, unpaid and free work contribute nothing to paid spending. The admin commitment total also accounts for outstanding orders.

The report lists published videos only. Individual prices, payment states, notes and private creator data stay out of the report. Anyone with the entire link can open it without an account. Disable or regenerate a link to revoke future access. Cover uploads use the public artwork bucket.

## View tracking

New videos default to **Automatic**. For published videos, the scheduled worker checks public TikTok posts via [TikWM](https://www.tikwm.com/) and YouTube videos and Shorts via [Return YouTube Dislike](https://returnyoutubedislike.com/). It sends just the public video ID or normalized TikTok share link. These providers can cache results. A successful check records the time and updates the view count if it changed. The report sums published views and refreshes once a minute while visible.

The first check normally takes a few minutes, with subsequent checks about hourly. Timeouts, missing counts and mismatched video IDs keep the last saved count and trigger a retry. For unavailable links or other platforms, select **Edit / update stats → View tracking → Manual** and save a count. Likes, comments and shares remain manual. Changing the link or switching to Manual cancels the previous tracking job.

The Supabase migration `promo_report_paid_budget_and_scheduled_view_counts` configures the report, the admin-only status table and the scheduled worker. The `nine-promo-view-refresh` job processes queued responses and starts due requests every minute. Only changes to video records trigger view history snapshots. Report viewers do not trigger external lookups.
