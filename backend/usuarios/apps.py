import os
import logging

from django.apps import AppConfig
from django.db.models.signals import post_save, post_delete, pre_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)

GENERIC_ADMIN_USERNAME = os.environ.get('GENERIC_ADMIN_USERNAME', 'admin')


def on_user_saved(sender, instance, created, **kwargs):
    """Al guardar un usuario, eliminar el admin genérico si se crea otro superuser.

    Ya no se crea automáticamente el admin genérico aquí; eso pasa sólo a través
    del comando de gestión `seed_demo`.
    """
    if instance.is_superuser and instance.username != GENERIC_ADMIN_USERNAME:
        User = get_user_model()
        User.objects.filter(username=GENERIC_ADMIN_USERNAME).exclude(pk=instance.pk).delete()


class UsuariosConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'usuarios'

    def ready(self):
        # Señales para mantener coherencia del admin genérico
        User = get_user_model()
        post_save.connect(on_user_saved, sender=User)

        from django.db.models.signals import post_delete, pre_save

        def eliminar_archivo(field_name):
            def before_save(sender, instance, **kwargs):
                if not instance.pk:
                    return
                try:
                    anterior = sender.objects.only(field_name).get(pk=instance.pk)
                    nuevo = getattr(instance, field_name, None)
                    viejo = getattr(anterior, field_name, None)
                    if viejo and (nuevo is None or not getattr(nuevo, 'name', None) or viejo.name != nuevo.name):
                        viejo.delete(save=False)
                except sender.DoesNotExist:
                    pass

            def after_delete(sender, instance, **kwargs):
                archivo = getattr(instance, field_name, None)
                if archivo:
                    archivo.delete(save=False)

            return before_save, after_delete

        for sender, field_name in (
            (User, 'foto_perfil'),
        ):
            before_save, after_delete = eliminar_archivo(field_name)
            pre_save.connect(before_save, sender=sender, weak=False)
            post_delete.connect(after_delete, sender=sender, weak=False)

        from .models import SitioImagen

        before_save, after_delete = eliminar_archivo('imagen')
        pre_save.connect(before_save, sender=SitioImagen, weak=False)
        post_delete.connect(after_delete, sender=SitioImagen, weak=False)
