import 'package:shelf/shelf.dart';

import '../core/calendar_date.dart';
import 'preregistration_store.dart';
import 'server_logger.dart';
import 'sources.dart';

Handler createApiHandler({
  required NeisSource neis,
  required HolidaySource holidays,
  required PreregistrationStore preregistrations,
  required ServerLogger logger,
  required Uri siteBaseUrl,
  CalendarDate Function()? today,
}) =>
    (Request request) => Response(501);
