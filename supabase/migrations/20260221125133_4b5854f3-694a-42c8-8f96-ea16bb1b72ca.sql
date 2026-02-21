
-- Table for website bug reports
CREATE TABLE public.site_bugs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  page_url TEXT,
  screenshot_url TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_bugs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view site bugs" ON public.site_bugs FOR SELECT USING (true);
CREATE POLICY "Authenticated users can report bugs" ON public.site_bugs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own bugs" ON public.site_bugs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all bugs" ON public.site_bugs FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_site_bugs_updated_at
  BEFORE UPDATE ON public.site_bugs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
