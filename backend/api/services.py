from django.db import transaction
from .models import RemedeSelection, Remede

def enregistrer_selection(remede, user, resolved: bool):
    with transaction.atomic():
        RemedeSelection.objects.create(remede=remede, user=user, resolved=resolved)

        if resolved:
            remede.resolved_count += 1

            if remede.resolved_count >= 5:
                remede.ordre = 1
                remede.resolved_count = 0
                remede.save()

                autres = Remede.objects.filter(cause=remede.cause).exclude(id=remede.id)
                ordre = 2
                for r in autres.order_by('ordre'):
                    r.ordre = ordre
                    r.save()
                    ordre += 1
            else:
                remede.save()
