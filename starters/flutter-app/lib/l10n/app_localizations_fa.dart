// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Persian (`fa`).
class AppL10nFa extends AppL10n {
  AppL10nFa([String locale = 'fa']) : super(locale);

  @override
  String get appTitle => 'اپ نمونه';

  @override
  String get emailLabel => 'ایمیل';

  @override
  String get passwordLabel => 'گذرواژه';

  @override
  String get nameLabel => 'نام';

  @override
  String get emailRequired => 'ایمیل خود را وارد کنید';

  @override
  String get emailInvalid => 'یک ایمیل معتبر وارد کنید';

  @override
  String get passwordRequired => 'گذرواژه را وارد کنید';

  @override
  String passwordTooShort(int min) {
    return 'حداقل $min نویسه وارد کنید';
  }

  @override
  String get nameRequired => 'نام خود را وارد کنید';

  @override
  String get signInTitle => 'خوش آمدید';

  @override
  String get signInSubtitle => 'برای مدیریت پروژه‌ها وارد شوید.';

  @override
  String get signInAction => 'ورود';

  @override
  String get signUpTitle => 'ساخت حساب کاربری';

  @override
  String get signUpAction => 'ساخت حساب';

  @override
  String get noAccountPrompt => 'تازه آمده‌اید؟ حساب بسازید';

  @override
  String get haveAccountPrompt => 'حساب دارید؟ وارد شوید';

  @override
  String get magicLinkAction => 'پیوند ورود را برایم ایمیل کن';

  @override
  String get magicLinkSent => 'صندوق ایمیل خود را برای پیوند ورود بررسی کنید.';

  @override
  String get verifyEmailSent =>
      'حساب ساخته شد. ایمیل خود را تأیید کنید و سپس وارد شوید.';

  @override
  String get emailNotVerified =>
      'ابتدا ایمیل خود را تأیید کنید. پیوندی برایتان فرستادیم.';

  @override
  String get orgTitle => 'یک فضای کاری انتخاب کنید';

  @override
  String get orgSubtitle => 'پروژه‌های شما در یک فضای کاری قرار دارند.';

  @override
  String get orgCreateHeading => 'ساخت فضای کاری';

  @override
  String get orgNameLabel => 'نام فضای کاری';

  @override
  String get orgNameRequired => 'نام فضای کاری را وارد کنید';

  @override
  String get orgSlugLabel => 'نام کوتاه (نشانی)';

  @override
  String get orgSlugInvalid =>
      'از حروف کوچک انگلیسی، عدد و خط تیره استفاده کنید';

  @override
  String get orgCreateAction => 'ساخت فضای کاری';

  @override
  String get orgYourWorkspaces => 'فضاهای کاری شما';

  @override
  String get navProjects => 'پروژه‌ها';

  @override
  String get navNotifications => 'صندوق';

  @override
  String get navSettings => 'تنظیمات';

  @override
  String get projectsTitle => 'پروژه‌ها';

  @override
  String get projectsEmptyTitle => 'هنوز پروژه‌ای نیست';

  @override
  String get projectsEmptyBody => 'برای شروع، اولین پروژه را بسازید.';

  @override
  String get projectsNew => 'پروژه جدید';

  @override
  String get projectsLoadMoreFailed =>
      'بارگذاری ادامه ناموفق بود. برای تلاش دوباره بزنید.';

  @override
  String get projectsLoadFailed => 'بارگذاری پروژه‌ها ناموفق بود';

  @override
  String get createProjectTitle => 'پروژه جدید';

  @override
  String get projectNameLabel => 'نام';

  @override
  String get projectNameRequired => 'نام پروژه را وارد کنید';

  @override
  String get projectDescriptionLabel => 'توضیحات (اختیاری)';

  @override
  String get projectBudgetLabel => 'بودجه';

  @override
  String get projectBudgetRequired => 'بودجه‌ای بزرگ‌تر از صفر وارد کنید';

  @override
  String get projectCurrencyLabel => 'ارز';

  @override
  String get createAction => 'ساخت';

  @override
  String get retry => 'تلاش دوباره';

  @override
  String get projectCreated => 'پروژه ساخته شد';

  @override
  String get projectBudget => 'بودجه';

  @override
  String get filesTitle => 'فایل‌ها';

  @override
  String get filesUpload => 'بارگذاری تصویر';

  @override
  String get filesEmpty => 'در این نشست چیزی بارگذاری نشده است.';

  @override
  String get fileStatusPending => 'در حال بارگذاری';

  @override
  String get fileStatusScanning => 'در حال اسکن';

  @override
  String get fileStatusClean => 'آماده';

  @override
  String get fileStatusInfected => 'مسدود';

  @override
  String get fileStatusFailed => 'ناموفق';

  @override
  String get notificationsTitle => 'صندوق';

  @override
  String get notificationsEmptyTitle => 'همه‌چیز خوانده شده است';

  @override
  String get notificationsEmptyBody =>
      'اعلان‌های جدید اینجا نمایش داده می‌شوند.';

  @override
  String get notificationsMarkAll => 'خواندن همه';

  @override
  String get notificationsLoadFailed => 'بارگذاری اعلان‌ها ناموفق بود';

  @override
  String get settingsTitle => 'تنظیمات';

  @override
  String get settingsAppearance => 'ظاهر';

  @override
  String get themeSystem => 'سیستم';

  @override
  String get themeLight => 'روشن';

  @override
  String get themeDark => 'تیره';

  @override
  String get settingsLanguage => 'زبان';

  @override
  String get languageSystem => 'زبان دستگاه';

  @override
  String get languageEn => 'English (انگلیسی)';

  @override
  String get languageFa => 'فارسی';

  @override
  String get settingsAccount => 'حساب کاربری';

  @override
  String get settingsSwitchWorkspace => 'تغییر فضای کاری';

  @override
  String get settingsSignOut => 'خروج';

  @override
  String get offlineBanner => 'آفلاین هستید';

  @override
  String get splashFailed => 'اتصال به سرور برقرار نشد';

  @override
  String get genericError => 'مشکلی پیش آمد';

  @override
  String get welcomeArtLabel => 'تصویر سه‌بعدی چرخان لپ‌تاپ';

  @override
  String get emptyArtLabel => 'تصویر سه‌بعدی چرخان گیاه';
}
