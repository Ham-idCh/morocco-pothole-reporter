
DROP VIEW IF EXISTS public.report_vote_counts;
CREATE VIEW public.report_vote_counts WITH (security_invoker=on) AS
  SELECT report_id, COUNT(*)::INT AS vote_count
  FROM public.report_votes
  GROUP BY report_id;
