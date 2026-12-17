import * as WebBrowser from "expo-web-browser";
import { API_URL } from "@/api";

/** Opens a page of the web app (an `href` from the API) until its phone screen exists. */
export async function openOnWeb(href: string): Promise<boolean> {
  try {
    await WebBrowser.openBrowserAsync(`${API_URL}${href.startsWith("/") ? href : `/${href}`}`);
    return true;
  } catch {
    return false;
  }
}
