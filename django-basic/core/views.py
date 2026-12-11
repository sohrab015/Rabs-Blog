from django.shortcuts import render
from django.contrib.auth.mixins import LoginRequiredMixin
from django.db.models import Q
from django.views.generic import ListView, DetailView, CreateView
from django.urls import reverse_lazy
from .models import Post
from .forms import PostForm

class PostListView(ListView):
    """
    View to display a list of all blog posts.
    Ordered by creation date (newest first).
    """
    model = Post
    template_name = 'core/post_list.html'
    context_object_name = 'posts'
    ordering = ['-created_at']

    def get_queryset(self):
        return Post.objects.filter(is_published=True).order_by('-created_at')

class PostDetailView(DetailView):
    """
    View to display the details of a single blog post.
    """
    model = Post
    template_name = 'core/post_detail.html'

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.is_staff:
            return Post.objects.all()
        if user.is_authenticated:
            return Post.objects.filter(Q(is_published=True) | Q(author=user))
        return Post.objects.filter(is_published=True)

class PostCreateView(LoginRequiredMixin, CreateView):
    """
    View to create a new blog post.
    Redirects to the post list upon success.
    """
    model = Post
    form_class = PostForm
    template_name = 'core/post_form.html'
    success_url = reverse_lazy('post-list')

    def form_valid(self, form):
        form.instance.author = self.request.user
        return super().form_valid(form)
