import { Platform } from 'react-native';
import {
  SUGGESTION_CATEGORIES,
  SUGGESTION_TYPES,
  SUGGESTION_LIMITS,
} from './featureSuggestionConstants';

/**
 * Submits a feature suggestion using the existing authenticated Supabase client.
 * Pass your app's shared supabaseClient instance to avoid duplicate clients.
 */
export async function submitFeatureSuggestion({
  supabaseClient,
  category,
  suggestionType,
  title,
  details = '',
  attachmentPath = null,
  appVersion = '1.0.0-beta',
}) {
  const cleanTitle = String(title || '').trim();
  const cleanDetails = String(details || '').trim();

  if (!SUGGESTION_CATEGORIES.includes(category)) {
    throw new Error('Please select a valid category.');
  }
  if (!SUGGESTION_TYPES.includes(suggestionType)) {
    throw new Error('Please select a suggestion type.');
  }
  if (cleanTitle.length < SUGGESTION_LIMITS.TITLE_MIN) {
    throw new Error(`Title must be at least ${SUGGESTION_LIMITS.TITLE_MIN} characters.`);
  }
  if (cleanTitle.length > SUGGESTION_LIMITS.TITLE_MAX) {
    throw new Error(`Title cannot exceed ${SUGGESTION_LIMITS.TITLE_MAX} characters.`);
  }
  if (cleanDetails.length > SUGGESTION_LIMITS.DETAILS_MAX) {
    throw new Error(`Details cannot exceed ${SUGGESTION_LIMITS.DETAILS_MAX} characters.`);
  }

  if (!supabaseClient?.auth || !supabaseClient?.from) {
    throw new Error('Supabase client is not ready.');
  }

  const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
  if (sessionError || !sessionData?.session?.user?.id) {
    const err = new Error('Please log in to submit your suggestion.');
    err.code = 'AUTH_REQUIRED';
    throw err;
  }

  const payload = {
    category,
    suggestion_type: suggestionType,
    title: cleanTitle,
    details: cleanDetails,
    attachment_path: attachmentPath || null,
    app_version: appVersion,
    platform: Platform.OS,
    device_os_version: String(Platform.Version || ''),
  };

  const { data, error } = await supabaseClient
    .from('feature_suggestions')
    .insert(payload)
    .select('id, suggestion_code, status, created_at')
    .single();

  if (error) {
    if (error.message?.includes('RATE_LIMITED')) {
      throw new Error('You can submit up to 2 suggestions per minute. Please wait a moment.');
    }
    if (error.message?.includes('DUPLICATE_SUBMISSION')) {
      throw new Error('You recently submitted this exact suggestion.');
    }
    throw new Error(error.message || 'Could not submit suggestion. Please try again.');
  }

  return data;
}
