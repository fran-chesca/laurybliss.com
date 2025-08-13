from allauth.account.adapter import DefaultAccountAdapter


class CustomAccountAdapter(DefaultAccountAdapter):

    def is_open_for_signup(self, request):
        return True  # Signup always allowed

    def is_email_verified(self, request, email_address):
        # By default, return False (email must be verified)
        return False

    def login_allowed(self, user):
        if not user.emailaddress_set.filter(verified=True).exists():
            return False  # 🔐 Block login if email not verified
        return super().login_allowed(user)

    def send_confirmation_mail(self, request, emailaddress, signup):
        """
        Optionally customize the email confirmation message here.
        """
        super().send_confirmation_mail(request, emailaddress, signup)
