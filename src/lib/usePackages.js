import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
export const audienceLabels={authors:'Authors',publishers:'Publishers','bookish-brands':'Bookish brands'};
export function usePackages(admin=false){
 return useQuery({queryKey:['studio-packages',admin?'admin':'public'],queryFn:async()=>{
  let query=supabase.from('packages').select('*').order('display_order').order('created_at');
  if(!admin)query=query.eq('published',true);
  const {data,error}=await query;if(error)throw error;return data||[];
 },staleTime:0,refetchOnWindowFocus:true});
}
