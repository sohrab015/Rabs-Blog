from django.db import models
from django.conf import settings

class Post(models.Model):
    """
    Model representing a blog post.
    
    Attributes:
        title (str): The title of the post.
        content (str): The main content of the post.
        created_at (datetime): The date and time when the post was created.
        updated_at (datetime): The date and time when the post was last updated.
    """
    title = models.CharField(max_length=200)
    content = models.TextField()
    # Nullable so existing posts survive the schema migration without reassignment.
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='posts',
    )
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        """
        String representation of the Post object.
        """
        return self.title
