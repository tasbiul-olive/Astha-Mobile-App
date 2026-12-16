import 'package:url_launcher/url_launcher.dart';

import 'api.dart';

/// Opens a web page of the app (an `href` from the API, e.g. /quotations/abc) in the browser.
/// Used until that screen exists on the phone.
Future<bool> openOnWeb(String href) {
  final path = href.startsWith('/') ? href : '/$href';
  return launchUrl(Uri.parse('$apiBaseUrl$path'), mode: LaunchMode.externalApplication);
}
